import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { PROFILE_CONFIG, projects, telemetryFallback } from '../../data/portfolioData.js';
import { useScrollContext } from '../../context/ScrollContext.jsx';
import BootTerminal from './BootTerminal.jsx';
import GitReleaseLog from './GitReleaseLog.jsx';
import HandshakeCard from './HandshakeCard.jsx';
import InteractivePrompt from './InteractivePrompt.jsx';
import RuntimeSwitcher from './RuntimeSwitcher.jsx';

/** Pixel-sharp HTML screen bezel, aligned with the display fly-in from 58% onward. */
export default function ScreenDisplay({ children, progress: progressProp, activeAct }) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;
  const [runtimeService, setRuntimeService] = useState('android-runtime.service');
  const opacity = Math.min(1, Math.max(0, (progress - 0.58) / 0.02));
  const contentRef = useRef(null);
  const view = progress >= 0.6 && progress < 0.75
    ? 'boot'
    : progress >= 0.75 && progress < 0.85
      ? 'git'
      : progress >= 0.85 && progress < 0.94
        ? 'runtime'
        : progress >= 0.94
          ? 'handshake'
          : 'idle';

  useLayoutEffect(() => {
    if (!contentRef.current || view === 'idle') return undefined;
    const tween = gsap.fromTo(contentRef.current,
      { autoAlpha: 0, y: 12, filter: 'blur(3px)' },
      { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.42, ease: 'power2.out', overwrite: true },
    );
    return () => tween.kill();
  }, [view]);

  if (progress < 0.58) return null;

  const screenContent = children ?? (
    <>
      {view === 'boot' && <BootTerminal progress={progress} profileConfig={PROFILE_CONFIG} showStaticPrompt={false} />}
      {view === 'git' && <GitReleaseLog progress={progress} projects={projects} telemetry={telemetryFallback} profileConfig={PROFILE_CONFIG} />}
      {view === 'runtime' && <RuntimeSwitcher progress={progress} projects={projects} activeService={runtimeService} onServiceChange={setRuntimeService} />}
      {view === 'handshake' && <HandshakeCard progress={progress} profileConfig={PROFILE_CONFIG} />}
    </>
  );

  return (
    <div aria-label="Laptop display" data-active-act={activeAct ?? context.activeAct} style={{ position: 'fixed', zIndex: 3, left: '50%', top: '50%', width: 'min(96vw, 1600px, 150vh)', aspectRatio: '1.6 / 1', transform: 'translate(-50%, -50%)', padding: 'clamp(5px, .8vw, 12px)', border: '1px solid rgba(255,255,255,.24)', borderRadius: 'clamp(7px, 1vw, 14px)', background: 'linear-gradient(145deg, #292929, #000000 38%, #141414)', boxShadow: '0 0 54px rgba(255,255,255,.08), 0 32px 100px rgba(0,0,0,.6)', opacity, pointerEvents: opacity > 0.96 ? 'auto' : 'none', overflow: 'hidden' }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: 4, background: '#000000' }}>
        <div ref={contentRef} style={{ width: '100%', height: progress >= 0.6 ? 'calc(100% - 68px)' : '100%', overflow: 'hidden' }}>{screenContent}</div>
        {progress >= 0.6 && <InteractivePrompt progress={progress} scrollToProgress={context.scrollToProgress} onRuntimeServiceChange={setRuntimeService} />}
      </div>
    </div>
  );
}
