import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useScrollContext } from '../../context/ScrollContext.jsx';

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 150;
const SEQUENCE_END = 0.6;
const FRAME_URL = (frame) => `/frames/frame_${String(frame).padStart(4, '0')}.webp`;

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const smoothstep = (value) => value * value * (3 - 2 * value);

/** Scroll-scrubbed, high-DPI image sequence; keeps decoded images bounded for mobile memory. */
export default function ScrollFrameCanvas() {
  const canvasRef = useRef(null);
  const { progress } = useScrollContext();
  const sequenceOpacity = 1 - smoothstep(clamp01((progress - 0.55) / 0.07));

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: false, desynchronized: true });
    if (!canvas || !context) return undefined;

    const decodedFrames = new Map();
    const pendingFrames = new Map();
    const frameQueue = new Set();
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const frameState = { current: 1, desired: 1, direction: 1, raf: 0, dpr: 1, width: 0, height: 0, inFlight: 0 };
    let disposed = false;
    let resizeObserver;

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

    const trimDecodedFrames = () => {
      const protectedFrames = new Set([frameState.current, frameState.desired]);
      const ranked = [...decodedFrames.keys()].sort((a, b) =>
        Math.abs(a - frameState.desired) - Math.abs(b - frameState.desired));
      const keep = new Set([...ranked.slice(0, isMobile ? 5 : 8), ...protectedFrames]);
      for (const [frame, image] of decodedFrames) {
        if (keep.has(frame)) continue;
        image.src = '';
        decodedFrames.delete(frame);
      }
    };

    const pumpFrameQueue = () => {
      if (disposed) return;
      while (frameState.inFlight < 4 && frameQueue.size) {
        const nextFrame = [...frameQueue].sort((a, b) =>
          Math.abs(a - frameState.desired) - Math.abs(b - frameState.desired))[0];
        frameQueue.delete(nextFrame);
        if (decodedFrames.has(nextFrame) || pendingFrames.has(nextFrame)) continue;

        const image = new Image();
        image.decoding = 'async';
        image.fetchPriority = nextFrame === frameState.desired ? 'high' : 'low';
        pendingFrames.set(nextFrame, image);
        frameState.inFlight += 1;
        const finish = (ok) => {
          if (pendingFrames.get(nextFrame) !== image) return;
          pendingFrames.delete(nextFrame);
          frameState.inFlight -= 1;
          if (ok && !disposed) {
            decodedFrames.set(nextFrame, image);
            trimDecodedFrames();
            scheduleDraw();
          }
          pumpFrameQueue();
        };
        image.onload = () => {
          if (typeof image.decode === 'function') image.decode().then(() => finish(true)).catch(() => finish(true));
          else finish(true);
        };
        image.onerror = () => finish(false);
        image.src = FRAME_URL(nextFrame);
      }
    };

    const queueFrame = (frame) => {
      if (frame < 1 || frame > FRAME_COUNT || decodedFrames.has(frame) || pendingFrames.has(frame)) return;
      frameQueue.add(frame);
    };

    const queueFrameWindow = () => {
      for (const [frame, image] of pendingFrames) {
        if (Math.abs(frame - frameState.desired) <= 8) continue;
        pendingFrames.delete(frame);
        frameState.inFlight = Math.max(0, frameState.inFlight - 1);
        image.src = '';
      }
      frameQueue.clear();
      queueFrame(frameState.desired);
      for (let step = 1; step <= (isMobile ? 3 : 5); step += 1) {
        queueFrame(frameState.desired + frameState.direction * step);
      }
      for (let step = 1; step <= (isMobile ? 1 : 2); step += 1) {
        queueFrame(frameState.desired - frameState.direction * step);
      }
      pumpFrameQueue();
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
        queueFrameWindow();
        const retained = decodedFrames.get(frameState.current) ?? decodedFrames.get(1);
        if (retained) draw(retained);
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

    queueFrameWindow();

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const playhead = { frame: 0 };
    const tween = gsap.to(playhead, {
      frame: FRAME_COUNT - 1,
      ease: 'none',
      onUpdate: () => {
        const previous = frameState.desired;
        frameState.desired = Math.min(FRAME_COUNT, Math.max(1, Math.round(playhead.frame) + 1));
        if (frameState.desired !== previous) {
          frameState.direction = Math.sign(frameState.desired - previous) || frameState.direction;
          queueFrameWindow();
          scheduleDraw();
        }
      },
      scrollTrigger: {
        trigger: '#portfolio-scroll',
        start: 'top top',
        end: () => `+=${Math.max(1, Math.round(ScrollTrigger.maxScroll(window) * SEQUENCE_END))}`,
        scrub: 0.25,
        invalidateOnRefresh: true,
      },
    });

    return () => {
      disposed = true;
      if (frameState.raf) cancelAnimationFrame(frameState.raf);
      resizeObserver?.disconnect();
      tween.scrollTrigger?.kill();
      tween.kill();
      for (const image of pendingFrames.values()) image.src = '';
      for (const image of decodedFrames.values()) image.src = '';
      pendingFrames.clear();
      decodedFrames.clear();
      frameQueue.clear();
    };
  }, []);

  return (
    <div className="scroll-frame-scene" aria-label="Laptop hardware scroll sequence">
      <canvas ref={canvasRef} className="scroll-frame-canvas" style={{ opacity: sequenceOpacity }} aria-label="150-frame laptop hardware animation" role="img" />
    </div>
  );
}
