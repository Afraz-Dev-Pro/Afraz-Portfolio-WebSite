import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useScrollContext } from '../../context/ScrollContext.jsx';

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 150;
const SEQUENCE_END = 0.6;
const FRAME_URL = (frame) => `/frames/frame_${String(frame).padStart(4, '0')}.webp`;
const CALLOUTS = [
  { name: 'GPU', className: 'frame-tag-gpu', color: '#FB7185' },
  { name: 'MOTHERBOARD', className: 'frame-tag-board', color: '#22C55E' },
  { name: 'RAM', className: 'frame-tag-ram', color: '#38BDF8' },
  { name: 'SSD', className: 'frame-tag-ssd', color: '#FB923C' },
  { name: 'HDD', className: 'frame-tag-hdd', color: '#E5E7EB' },
];

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const smoothstep = (value) => value * value * (3 - 2 * value);

/** Scroll-scrubbed, high-DPI image sequence; keeps decoded images bounded for mobile memory. */
export default function ScrollFrameCanvas() {
  const canvasRef = useRef(null);
  const preloadBarRef = useRef(null);
  const { progress } = useScrollContext();
  const sequenceOpacity = 1 - smoothstep(clamp01((progress - 0.55) / 0.07));
  const calloutOpacity = smoothstep(clamp01((progress - 0.15) / 0.025))
    * (1 - smoothstep(clamp01((progress - 0.425) / 0.025)));

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: false, desynchronized: true });
    if (!canvas || !context) return undefined;

    const decodedFrames = new Map();
    const frameState = { current: 1, desired: 1, pending: null, raf: 0, dpr: 1, width: 0, height: 0 };
    let disposed = false;
    let preloadCancelled = false;
    let idleId;
    let timeoutId;
    let resizeObserver;
    let preloadFinished = 0;
    let firstFrameLoaded = false;
    let scrollActive = false;
    let resumePreload = null;
    const onScrollStart = () => { scrollActive = true; };
    const onScrollEnd = () => {
      scrollActive = false;
      resumePreload?.();
      resumePreload = null;
    };
    ScrollTrigger.addEventListener('scrollStart', onScrollStart);
    ScrollTrigger.addEventListener('scrollEnd', onScrollEnd);

    const updateProgressBar = () => {
      const bar = preloadBarRef.current;
      if (!bar) return;
      const total = FRAME_COUNT;
      const percent = Math.min(1, (preloadFinished + (firstFrameLoaded ? 1 : 0)) / total);
      bar.style.transform = `scaleX(${percent})`;
      bar.style.opacity = percent >= 1 ? '0' : '1';
    };

    const draw = (image) => {
      if (!image?.naturalWidth || !frameState.width || !frameState.height) return;
      const width = frameState.width;
      const height = frameState.height;
      // Keep a black safety margin around the machine so the intact laptop and
      // exploded parts stay comfortably inside the viewport on wide monitors.
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight) * 0.82;
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      context.setTransform(frameState.dpr, 0, 0, frameState.dpr, 0, 0);
      context.fillStyle = '#000000';
      context.fillRect(0, 0, width, height);
      context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    };

    const keepRecentFrames = () => {
      const maxDecoded = 10;
      while (decodedFrames.size > maxDecoded) {
        const oldest = decodedFrames.keys().next().value;
        if (oldest === frameState.desired && decodedFrames.size > 1) {
          const image = decodedFrames.get(oldest);
          decodedFrames.delete(oldest);
          decodedFrames.set(oldest, image);
          continue;
        }
        decodedFrames.delete(oldest);
      }
    };

    const requestFrame = (frame) => {
      const image = new Image();
      image.decoding = 'async';
      image.fetchPriority = 'high';
      image.onload = () => {
        if (disposed) return;
        decodedFrames.set(frame, image);
        keepRecentFrames();
        if (frame === 1) updateProgressBar();
        if (frameState.pending === image) frameState.pending = null;
        scheduleDraw();
      };
      image.onerror = () => {
        if (frameState.pending === image) frameState.pending = null;
      };
      frameState.pending = image;
      image.src = FRAME_URL(frame);
    };

    const scheduleDraw = () => {
      if (frameState.raf || disposed) return;
      frameState.raf = requestAnimationFrame(() => {
        frameState.raf = 0;
        const desired = frameState.desired;
        const image = decodedFrames.get(desired);
        if (image?.complete && image.naturalWidth) {
          decodedFrames.delete(desired);
          decodedFrames.set(desired, image);
          frameState.current = desired;
          draw(image);
          return;
        }
        if (!frameState.pending) requestFrame(desired);
        else if (frameState.pending.complete && frameState.pending.naturalWidth) {
          decodedFrames.set(frameState.current, frameState.pending);
          frameState.pending = null;
          scheduleDraw();
        } else {
          const retained = decodedFrames.get(frameState.current) ?? decodedFrames.get(1);
          if (retained) draw(retained);
        }
      });
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      frameState.width = bounds.width;
      frameState.height = bounds.height;
      frameState.dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5);
      canvas.width = Math.max(1, Math.round(bounds.width * frameState.dpr));
      canvas.height = Math.max(1, Math.round(bounds.height * frameState.dpr));
      context.setTransform(frameState.dpr, 0, 0, frameState.dpr, 0, 0);
      context.fillStyle = '#000000';
      context.fillRect(0, 0, bounds.width, bounds.height);
      scheduleDraw();
    };

    const firstFrame = new Image();
    firstFrame.decoding = 'async';
    firstFrame.fetchPriority = 'high';
    firstFrame.onload = () => {
      if (disposed) return;
      firstFrameLoaded = true;
      decodedFrames.set(1, firstFrame);
      updateProgressBar();
      scheduleDraw();
    };
    firstFrame.src = FRAME_URL(1);
    frameState.pending = firstFrame;

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const playhead = { frame: 0 };
    const tween = gsap.to(playhead, {
      frame: FRAME_COUNT - 1,
      ease: 'none',
      onUpdate: () => {
        frameState.desired = Math.min(FRAME_COUNT, Math.max(1, Math.round(playhead.frame) + 1));
        scheduleDraw();
      },
      scrollTrigger: {
        trigger: '#portfolio-scroll',
        start: 'top top',
        end: () => `+=${Math.max(1, Math.round(ScrollTrigger.maxScroll(window) * SEQUENCE_END))}`,
        scrub: 0.4,
        invalidateOnRefresh: true,
      },
    });

    const preloadFrames = async () => {
      let nextFrame = 2;
      while (!preloadCancelled && nextFrame <= FRAME_COUNT) {
        if (scrollActive) {
          await new Promise((resolve) => { resumePreload = resolve; });
          if (preloadCancelled) return;
        }
        if ('requestIdleCallback' in window) {
          await new Promise((resolve) => window.requestIdleCallback(resolve, { timeout: 900 }));
        }
        if (preloadCancelled || scrollActive) continue;
        const frame = nextFrame++;
        try {
          const response = await fetch(FRAME_URL(frame), { cache: 'force-cache', priority: 'low' });
          if (response.ok) await response.arrayBuffer();
        } catch {
          // The currently needed frame can still load directly through Image if preload is unavailable.
        }
        if (preloadCancelled) return;
        preloadFinished += 1;
        updateProgressBar();
      }
    };
    const startPreload = () => { if (!preloadCancelled) void preloadFrames(); };
    if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(startPreload, { timeout: 1200 });
    else timeoutId = window.setTimeout(startPreload, 350);

    return () => {
      disposed = true;
      preloadCancelled = true;
      if (frameState.raf) cancelAnimationFrame(frameState.raf);
      if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
      if (timeoutId) window.clearTimeout(timeoutId);
      resizeObserver?.disconnect();
      ScrollTrigger.removeEventListener('scrollStart', onScrollStart);
      ScrollTrigger.removeEventListener('scrollEnd', onScrollEnd);
      resumePreload?.();
      tween.scrollTrigger?.kill();
      tween.kill();
      frameState.pending?.removeAttribute('src');
      decodedFrames.clear();
    };
  }, []);

  return (
    <div className="scroll-frame-scene" aria-label="Laptop hardware scroll sequence">
      <canvas ref={canvasRef} className="scroll-frame-canvas" style={{ opacity: sequenceOpacity }} aria-label="150-frame laptop hardware animation" role="img" />
      <div className="frame-preload-hairline" ref={preloadBarRef} aria-hidden="true" />
      <div className="frame-hardware-callouts" aria-hidden="true" style={{ opacity: calloutOpacity }}>
        {CALLOUTS.map((part) => (
          <span key={part.name} className={`frame-hardware-tag ${part.className}`} style={{ '--tag-color': part.color }}>
            <i />{part.name}
          </span>
        ))}
      </div>
    </div>
  );
}
