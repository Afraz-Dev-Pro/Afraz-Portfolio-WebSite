import { memo, useEffect, useLayoutEffect, useRef } from 'react';
import { FRAME_DIRECTORY, TOTAL_FRAMES } from '../../data/frameConfig.js';

const PRELOAD_CONCURRENCY = 6;

const frameUrl = (index) => `${FRAME_DIRECTORY}/frame_${String(index + 1).padStart(4, '0')}.webp`;

// Module-level StrictMode-safe Image cache so remounts never abort or duplicate requests.
const frameImages = new Array(TOTAL_FRAMES);
const frameStates = new Array(TOTAL_FRAMES).fill('idle'); // 'idle' | 'loading' | 'loaded' | 'error'
const frameSubscribers = new Map();
const preloadQueue = [];
const queuedFrames = new Set();
let activeLoads = 0;
let preloadSeeded = false;

function isImageReady(img) {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

function notifySubscribers(index, img) {
  const subs = frameSubscribers.get(index);
  if (!subs) return;
  frameSubscribers.delete(index);
  for (const cb of subs) {
    cb(index, img);
  }
}

function subscribeFrame(index, cb) {
  if (!cb) return () => {};
  let subs = frameSubscribers.get(index);
  if (!subs) {
    subs = new Set();
    frameSubscribers.set(index, subs);
  }
  subs.add(cb);
  return () => {
    const current = frameSubscribers.get(index);
    if (!current) return;
    current.delete(cb);
    if (current.size === 0) frameSubscribers.delete(index);
  };
}

function loadFrameImage(index, onLoad, priority = 'low', onSettled) {
  if (index < 0 || index >= TOTAL_FRAMES) {
    onSettled?.();
    return null;
  }

  const existing = frameImages[index];
  if (existing) {
    if (isImageReady(existing)) {
      frameStates[index] = 'loaded';
      onLoad?.(index, existing);
      onSettled?.();
      return existing;
    }
    if (frameStates[index] === 'loading') {
      if (onLoad) subscribeFrame(index, onLoad);
      if (onSettled) {
        existing.addEventListener('load', onSettled, { once: true });
        existing.addEventListener('error', onSettled, { once: true });
      }
      return existing;
    }
  }

  const img = new Image();
  img.decoding = 'async';
  if ('fetchPriority' in img) {
    img.fetchPriority = priority;
  }
  frameImages[index] = img;
  frameStates[index] = 'loading';
  if (onLoad) subscribeFrame(index, onLoad);

  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    onSettled?.();
  };

  img.onload = () => {
    frameStates[index] = 'loaded';
    notifySubscribers(index, img);
    finish();
  };

  img.onerror = () => {
    frameStates[index] = 'error';
    frameSubscribers.delete(index);
    finish();
  };

  img.src = frameUrl(index);

  if (isImageReady(img) && frameStates[index] === 'loading') {
    frameStates[index] = 'loaded';
    notifySubscribers(index, img);
    finish();
  }

  return img;
}

function pumpPreloadQueue() {
  while (activeLoads < PRELOAD_CONCURRENCY && preloadQueue.length > 0) {
    const index = preloadQueue.shift();
    if (isImageReady(frameImages[index])) continue;
    activeLoads += 1;
    loadFrameImage(index, null, 'low', () => {
      activeLoads = Math.max(0, activeLoads - 1);
      pumpPreloadQueue();
    });
  }
}

function enqueuePreload(index) {
  if (index < 0 || index >= TOTAL_FRAMES) return;
  if (isImageReady(frameImages[index]) || queuedFrames.has(index)) return;
  queuedFrames.add(index);
  preloadQueue.push(index);
}

function startBackgroundPreload() {
  if (!preloadSeeded) {
    preloadSeeded = true;
    // Keyframes every 10th frame first so fast scrolling immediately hits crisp frames.
    for (let i = 9; i < TOTAL_FRAMES; i += 10) {
      enqueuePreload(i);
    }
    enqueuePreload(TOTAL_FRAMES - 1);
    for (let i = 1; i < TOTAL_FRAMES; i += 1) {
      enqueuePreload(i);
    }
  }
  pumpPreloadQueue();
}

function prioritizeFrame(index) {
  if (index < 0 || index >= TOTAL_FRAMES) return;
  if (isImageReady(frameImages[index]) || frameStates[index] === 'loading') return;
  const pos = preloadQueue.indexOf(index);
  if (pos > 0) {
    preloadQueue.splice(pos, 1);
    preloadQueue.unshift(index);
  } else if (pos === -1) {
    queuedFrames.add(index);
    preloadQueue.unshift(index);
  }
  pumpPreloadQueue();
}

function findNearestReadyIndex(targetIndex, lastDrawnIndex) {
  if (isImageReady(frameImages[targetIndex])) return targetIndex;

  if (lastDrawnIndex >= 0 && lastDrawnIndex < TOTAL_FRAMES && isImageReady(frameImages[lastDrawnIndex])) {
    return lastDrawnIndex;
  }

  for (let delta = 1; delta < TOTAL_FRAMES; delta += 1) {
    const forward = targetIndex + delta;
    if (forward < TOTAL_FRAMES && isImageReady(frameImages[forward])) {
      return forward;
    }
    const backward = targetIndex - delta;
    if (backward >= 0 && isImageReady(frameImages[backward])) {
      return backward;
    }
  }

  return 0;
}

/**
 * Scroll-scrubbed hardware frame sequence across 0%–60% scroll.
 * Uses native <img> compositing backed by StrictMode-safe new Image() preloading
 * so Firefox and Chromium render reliably without GPU Canvas2D blanking.
 */
function ScrollFrameCanvas({ progress = 0 }) {
  const imgRef = useRef(null);
  const controllerRef = useRef(null);

  useLayoutEffect(() => {
    const displayImg = imgRef.current;
    if (!displayImg) return undefined;

    const ctrl = {
      disposed: false,
      desiredIndex: 0,
      lastDrawnIndex: -1,
      direction: 1,
      rafId: 0,
      unsubs: new Set(),
      updateProgress: null,
    };
    controllerRef.current = ctrl;

    const renderFrame = (frameIndex) => {
      if (ctrl.disposed) return;

      const resolvedIndex = findNearestReadyIndex(frameIndex, ctrl.lastDrawnIndex);
      const nextUrl = frameUrl(resolvedIndex);

      if (displayImg.dataset.frameIndex !== String(resolvedIndex)) {
        displayImg.dataset.frameIndex = String(resolvedIndex);
        displayImg.src = nextUrl;
      }
      ctrl.lastDrawnIndex = resolvedIndex;

      if (!isImageReady(frameImages[frameIndex])) {
        requestFrameLoad(frameIndex);
      }
      for (let offset = 1; offset <= 3; offset += 1) {
        const neighbor = frameIndex + ctrl.direction * offset;
        if (neighbor >= 0 && neighbor < TOTAL_FRAMES) {
          prioritizeFrame(neighbor);
          frameImages[neighbor]?.decode?.().catch(() => {});
        }
      }
    };

    const scheduleRender = (frameIndex = ctrl.desiredIndex) => {
      if (ctrl.disposed) return;
      ctrl.desiredIndex = frameIndex;
      if (ctrl.rafId) return;
      ctrl.rafId = requestAnimationFrame(() => {
        ctrl.rafId = 0;
        renderFrame(ctrl.desiredIndex);
      });
    };

    function requestFrameLoad(index, priority = 'high') {
      if (index < 0 || index >= TOTAL_FRAMES) return;
      if (isImageReady(frameImages[index])) return;
      const unsub = subscribeFrame(index, (loadedIdx) => {
        ctrl.unsubs.delete(unsub);
        if (ctrl.disposed) return;
        if (loadedIdx === ctrl.desiredIndex || loadedIdx === 0) {
          requestAnimationFrame(() => {
            if (!ctrl.disposed) renderFrame(ctrl.desiredIndex);
          });
        }
      });
      ctrl.unsubs.add(unsub);
      loadFrameImage(index, null, priority);
    }

    ctrl.updateProgress = (value) => {
      // Frames 1..TOTAL_FRAMES map to 0..60%; afterward the final frame stays locked.
      const sequenceProgress = Math.max(0, Math.min(1, value / 0.6));
      const nextIndex = Math.max(
        0,
        Math.min(TOTAL_FRAMES - 1, Math.round(sequenceProgress * (TOTAL_FRAMES - 1))),
      );
      if (nextIndex !== ctrl.desiredIndex) {
        ctrl.direction = Math.sign(nextIndex - ctrl.desiredIndex) || ctrl.direction;
        ctrl.desiredIndex = nextIndex;
        scheduleRender(nextIndex);
      }
      if (!isImageReady(frameImages[nextIndex])) {
        requestFrameLoad(nextIndex, 'high');
      }
    };

    const firstReadyUnsub = subscribeFrame(0, () => {
      ctrl.unsubs.delete(firstReadyUnsub);
      if (ctrl.disposed) return;
      requestAnimationFrame(() => {
        if (!ctrl.disposed) renderFrame(ctrl.desiredIndex);
      });
      startBackgroundPreload();
    });
    ctrl.unsubs.add(firstReadyUnsub);

    const firstImage = loadFrameImage(0, null, 'high');
    if (isImageReady(firstImage)) {
      ctrl.unsubs.delete(firstReadyUnsub);
      requestAnimationFrame(() => {
        if (!ctrl.disposed) renderFrame(ctrl.desiredIndex);
      });
      startBackgroundPreload();
    } else {
      scheduleRender(0);
    }

    return () => {
      ctrl.disposed = true;
      if (ctrl.rafId) cancelAnimationFrame(ctrl.rafId);
      for (const unsub of ctrl.unsubs) unsub();
      ctrl.unsubs.clear();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.updateProgress?.(progress);
  }, [progress]);

  const isTransitioningOut = progress > 0.6;
  const fade = !isTransitioningOut ? 1 : 1 - 0.78 * Math.min(1, (progress - 0.6) / 0.08);
  const blur = !isTransitioningOut ? 0 : Math.min(4, ((progress - 0.6) / 0.08) * 4);
  const mediaStyle = isTransitioningOut
    ? { opacity: fade, filter: `blur(${blur.toFixed(2)}px)`, transition: 'opacity 250ms linear, filter 250ms linear' }
    : undefined;

  return (
    <div
      className="scroll-frame-scene pointer-events-none absolute inset-0 z-0 h-screen w-full overflow-hidden"
      aria-label="Laptop hardware scroll sequence"
    >
      <img
        ref={imgRef}
        src={frameUrl(0)}
        alt={`${TOTAL_FRAMES}-frame laptop hardware animation`}
        decoding="sync"
        fetchPriority="high"
        draggable={false}
        className="scroll-frame-canvas block h-full w-full select-none object-cover object-center"
        style={mediaStyle}
      />
    </div>
  );
}

export default memo(ScrollFrameCanvas);
