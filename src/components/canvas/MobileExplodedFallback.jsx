import { useState } from 'react';

const COMPONENTS = [
  { name: 'GPU_RTX_4050', className: 'mobile-part-gpu', x: -30, y: 52, color: '#E5E5E5' },
  { name: 'CPU_Chip', className: 'mobile-part-cpu', x: 18, y: -54, color: '#D4D4D4' },
  { name: 'Motherboard_Core', className: 'mobile-part-board', x: -8, y: 38, color: '#22C55E' },
  { name: 'RAM_Modules', className: 'mobile-part-ram', x: 34, y: -18, color: '#E5E5E5' },
  { name: 'NVMe_Drives', className: 'mobile-part-nvme', x: 30, y: 44, color: '#D4D4D4' },
  { name: 'Cooling_Pipes', className: 'mobile-part-cooling', x: -22, y: -44, color: '#FB923C' },
];

const clamp01 = (value) => Math.max(0, Math.min(1, value));

/** Lightweight CSS 2D parallax scene used below the 768px viewport breakpoint. */
export default function MobileExplodedFallback({ progress = 0 }) {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const explode = clamp01((progress - 0.10) / 0.35);
  const zoom = clamp01((progress - 0.45) / 0.15);
  const hardwareFade = clamp01((progress - 0.45) / 0.15);

  return (
    <div
      className="mobile-scene"
      aria-hidden="true"
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setPointer({
          x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
        });
      }}
      onPointerLeave={() => setPointer({ x: 0, y: 0 })}
    >
      <div className="mobile-scene-grid" />
      <div className="mobile-scene-glow" />
      <div
        className="mobile-laptop-art"
        style={{
          transform: `translate3d(-50%, calc(-50% + ${zoom * 48}px), 0) perspective(900px) rotateX(${7 - pointer.y * 2.2 * (1 - zoom)}deg) rotateY(${pointer.x * 3.5 * (1 - zoom)}deg) scale(${1 + zoom * 0.22})`,
          opacity: 1 - hardwareFade * 0.48,
        }}
      >
        <div className="mobile-laptop-screen" style={{ transform: `translate3d(0, ${-explode * 76}px, ${explode * 28}px) rotateX(${(1 - zoom) * (-20 - explode * 16)}deg)` }}>
          <div className="mobile-screen-glass"><span>AFRAZ<span className="mobile-neutral">.SYS</span></span><i /></div>
          <span className="mobile-camera-dot" />
        </div>
        <div className="mobile-laptop-deck" style={{ transform: `translate3d(0, ${explode * 16}px, 0) rotateX(${explode * 8}deg)` }}>
          <div className="mobile-key-grid" />
          <div className="mobile-trackpad" />
          <div className="mobile-deck-edge" />
        </div>
        <div className="mobile-laptop-shadow" />
      </div>

      {COMPONENTS.map((part) => (
        <div
          key={part.name}
          className={`mobile-hardware-tag ${part.className}`}
          style={{
            color: part.color,
            borderColor: `${part.color}72`,
            opacity: explode * (1 - hardwareFade * 0.92),
            transform: `translate3d(calc(-50% + ${part.x * explode}px + ${pointer.x * 8}px), calc(-50% + ${part.y * explode}px + ${pointer.y * 6}px), 0) scale(${0.78 + explode * 0.22 - hardwareFade * 0.18})`,
          }}
        >
          <span className="mobile-tag-dot" style={{ background: part.color, boxShadow: `0 0 10px ${part.color}` }} />
          {part.name}
        </div>
      ))}
      <div className="mobile-scene-caption">{progress < 0.10 ? 'SYSTEM ASSEMBLY // IDLE' : progress < 0.45 ? 'HARDWARE MAP // EXPLODED' : 'DISPLAY LINK // ACTIVE'}</div>
    </div>
  );
}
