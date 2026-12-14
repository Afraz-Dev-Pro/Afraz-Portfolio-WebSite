import { memo, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SEQUENCES = {
  blender: { folder: '/frames', totalFrames: 150 },
  aiVideo: { folder: '/frames_video', totalFrames: 192 },
};
const ACTIVE = SEQUENCES.blender;

const FALLBACK_BG = '#0b192e';
const MAX_CONCURRENT_REQUESTS = 6;

// Module-level singleton caches prevent React StrictMode remounts or re-renders
// from aborting in-flight WebP requests (NS_BINDING_ABORTED / ERR_ABORTED).
const frameCache = new Map();
const preloadQueue = [];
const queuedUrls = new Set();
const frameListeners = new Set();
let activePreloadCount = 0;
let preloaderSequence = null;

function getFrameUrl(frame) {
  return `${ACTIVE.folder}/frame_${String(frame).padStart(4, '0')}.webp`;
}

function notifyFrameListeners(frameIndex) {
  for (const listener of frameListeners) {
    listener(frameIndex);
  }
}

function loadFrameImmediate(frameIndex) {
  const url = getFrameUrl(frameIndex);
  const existing = frameCache.get(url);
  if (existing) return existing;

  const img = new Image();
  img.decoding = 'async';
  img.fetchPriority = 'high';
  frameCache.set(url, img);

  img.addEventListener('load', () => {
    notifyFrameListeners(frameIndex);
  }, { once: true });

  img.src = url;
  if (img.complete && img.naturalWidth > 0) {
    notifyFrameListeners(frameIndex);
  }
  return img;
}

function pumpPreloadQueue() {
  while (activePreloadCount < MAX_CONCURRENT_REQUESTS && preloadQueue.length > 0) {
    const frameIndex = preloadQueue.shift();
    const url = getFrameUrl(frameIndex);
    const existing = frameCache.get(url);
    if (existing && existing.complete && existing.naturalWidth > 0) {
      continue;
    }

    activePreloadCount += 1;
    const img = existing ?? new Image();
    if (!existing) {
      img.decoding = 'async';
      img.fetchPriority = 'low';
      frameCache.set(url, img);
    }

    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      activePreloadCount = Math.max(0, activePreloadCount - 1);
      pumpPreloadQueue();
    };

    img.addEventListener('load', () => {
      notifyFrameListeners(frameIndex);
      settle();
    }, { once: true });
    img.addEventListener('error', settle, { once: true });

    if (!img.src) {
      img.src = url;
    }
    if (img.complete) {
      if (img.naturalWidth > 0) notifyFrameListeners(frameIndex);
      settle();
    }
  }
}

function enqueueFrame(frameIndex) {
  if (frameIndex < 1 || frameIndex > ACTIVE.totalFrames) return;
  const url = getFrameUrl(frameIndex);
  const existing = frameCache.get(url);
  if (existing && existing.complete && existing.naturalWidth > 0) return;
  if (queuedUrls.has(url)) return;
  queuedUrls.add(url);
  preloadQueue.push(frameIndex);
}

function ensurePreloaderStarted() {
  const firstImg = loadFrameImmediate(1);

  if (preloaderSequence !== ACTIVE.folder) {
    preloaderSequence = ACTIVE.folder;
    preloadQueue.length = 0;
    queuedUrls.clear();

    // Load every 10th keyframe first so rapid scrubbing always has a crisp nearby fallback.
    for (let frame = 10; frame <= ACTIVE.totalFrames; frame += 10) {
      enqueueFrame(frame);
    }
    if (ACTIVE.totalFrames % 10 !== 0) {
      enqueueFrame(ACTIVE.totalFrames);
    }
    for (let frame = 2; frame <= ACTIVE.totalFrames; frame += 1) {
      enqueueFrame(frame);
    }
  }

  pumpPreloadQueue();
  return firstImg;
}

function prioritizeFrame(frameIndex) {
  const url = getFrameUrl(frameIndex);
  if (frameCache.has(url)) return;
  const idx = preloadQueue.indexOf(frameIndex);
  if (idx > 0) {
    preloadQueue.splice(idx, 1);
    preloadQueue.unshift(frameIndex);
    pumpPreloadQueue();
  }
}

function getReadyImage(frameIndex) {
  const img = frameCache.get(getFrameUrl(frameIndex));
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

function findNearestReadyFrame(desiredFrame) {
  const exact = getReadyImage(desiredFrame);
  if (exact) return { image: exact, frame: desiredFrame };

  for (let offset = 1; offset < ACTIVE.totalFrames; offset += 1) {
    const prev = desiredFrame - offset;
    if (prev >= 1) {
      const img = getReadyImage(prev);
      if (img) return { image: img, frame: prev };
    }
    const next = desiredFrame + offset;
    if (next <= ACTIVE.totalFrames) {
      const img = getReadyImage(next);
      if (img) return { image: img, frame: next };
    }
  }
  return { image: null, frame: 0 };
}

/** Scroll-scrubbed, HiDPI WebP sequence canvas pinned to the hero container. */
function ScrollFrameCanvas({ containerRef, onScrollProgress }) {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const onProgressRef = useRef(onScrollProgress);
  onProgressRef.current = onScrollProgress;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: false });
    const triggerEl = containerRef?.current ?? wrapperRef.current;
    if (!canvas || !context || !triggerEl) return undefined;

    const state = {
      desired: 1,
      lastDrawn: 0,
      raf: 0,
      dpr: 1,
      width: window.innerWidth,
      height: window.innerHeight,
    };
    let disposed = false;

    const drawCover = (img) => {
      const { width, height, dpr } = state;
      if (!width || !height) return;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.fillStyle = FALLBACK_BG;
      context.fillRect(0, 0, width, height);

      if (!img?.naturalWidth || !img?.naturalHeight) return;

      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const drawWidth = img.naturalWidth * scale;
      const drawHeight = img.naturalHeight * scale;
      const offsetX = (width - drawWidth) / 2;
      const offsetY = (height - drawHeight) / 2;
      context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    };

    const drawCurrentFrame = () => {
      if (disposed) return;
      const { image, frame } = findNearestReadyFrame(state.desired);
      if (!image) {
        prioritizeFrame(state.desired);
        drawCover(null);
        return;
      }
      if (frame !== state.desired) {
        prioritizeFrame(state.desired);
      }
      state.lastDrawn = frame;
      drawCover(image);
    };

    const scheduleDraw = () => {
      if (state.raf || disposed) return;
      state.raf = requestAnimationFrame(() => {
        state.raf = 0;
        drawCurrentFrame();
      });
    };

    const handleResize = () => {
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(state.width * state.dpr));
      canvas.height = Math.max(1, Math.round(state.height * state.dpr));
      drawCurrentFrame();
    };

    const onFrameReady = (loadedFrame) => {
      if (disposed) return;
      if (
        loadedFrame === state.desired
        || !state.lastDrawn
        || Math.abs(loadedFrame - state.desired) < Math.abs(state.lastDrawn - state.desired)
      ) {
        scheduleDraw();
      }
    };

    frameListeners.add(onFrameReady);
    window.addEventListener('resize', handleResize);
    handleResize();

    const firstImg = ensurePreloaderStarted();
    if (firstImg.complete && firstImg.naturalWidth > 0) {
      state.lastDrawn = 1;
      drawCover(firstImg);
    }

    const gsapContext = gsap.context(() => {
      const playhead = { frame: 0 };
      gsap.to(playhead, {
        frame: ACTIVE.totalFrames - 1,
        ease: 'none',
        onUpdate: () => {
          const nextDesired = Math.min(
            ACTIVE.totalFrames,
            Math.max(1, Math.round(playhead.frame) + 1),
          );
          if (nextDesired !== state.desired) {
            state.desired = nextDesired;
            scheduleDraw();
          }
        },
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top top',
          end: '+=4500',
          scrub: 0.5,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            onProgressRef.current?.(Math.max(0, Math.min(1, self.progress)));
          },
        },
      });
    }, triggerEl);

    return () => {
      disposed = true;
      frameListeners.delete(onFrameReady);
      window.removeEventListener('resize', handleResize);
      if (state.raf) cancelAnimationFrame(state.raf);
      gsapContext.revert();
    };
  }, [containerRef]);

  return (
    <div
      ref={wrapperRef}
      className="scroll-frame-scene pointer-events-none absolute inset-0 z-0 h-screen w-full overflow-hidden"
      aria-label="Laptop hardware scroll sequence"
    >
      <canvas
        ref={canvasRef}
        className="scroll-frame-canvas block h-screen w-full"
        aria-label={`${ACTIVE.totalFrames}-frame laptop hardware animation`}
        role="img"
      />
    </div>
  );
}

export default memo(ScrollFrameCanvas);
