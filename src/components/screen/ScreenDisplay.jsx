import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { PROFILE_CONFIG, projects, telemetryFallback } from '../../data/portfolioData.js';
import { useScrollContext } from '../../context/ScrollContext.jsx';
import BootTerminal from './BootTerminal.jsx';
import GitReleaseLog from './GitReleaseLog.jsx';
import HandshakeCard from './HandshakeCard.jsx';
import InteractivePrompt from './InteractivePrompt.jsx';
import RuntimeSwitcher from './RuntimeSwitcher.jsx';

/** Pixel-sharp HTML screen bezel, hidden until 88% scroll and fully interactive by 98%. */
export default function ScreenDisplay({
  children,
  progress: progressProp,
  activeAct,
  activeView: activeViewProp,
  onViewChange,
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;
  const [internalView, setInternalView] = useState('boot');
  const [runtimeService, setRuntimeService] = useState('android-runtime.service');
  const view = activeViewProp ?? internalView;
  const setView = onViewChange ?? setInternalView;

  const opacity = progress < 0.88 ? 0 : Math.min(1, Math.max(0, (progress - 0.88) / 0.10));
  const isVisible = progress >= 0.88;
  const isInteractive = progress >= 0.95;
  const contentRef = useRef(null);

  useLayoutEffect(() => {
    if (!contentRef.current || !isVisible) return undefined;
    const tween = gsap.fromTo(
      contentRef.current,
      { autoAlpha: 0, y: 12, filter: 'blur(3px)' },
      { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.42, ease: 'power2.out', overwrite: true },
    );
    return () => tween.kill();
  }, [view, isVisible]);

  if (!isVisible) return null;

  const screenContent = children ?? (
    <>
      {view === 'boot' && <BootTerminal progress={progress} profileConfig={PROFILE_CONFIG} showStaticPrompt={false} forceVisible />}
      {view === 'git' && <GitReleaseLog progress={progress} projects={projects} telemetry={telemetryFallback} profileConfig={PROFILE_CONFIG} forceVisible />}
      {view === 'runtime' && <RuntimeSwitcher progress={progress} projects={projects} activeService={runtimeService} onServiceChange={setRuntimeService} forceVisible />}
      {view === 'handshake' && <HandshakeCard progress={progress} profileConfig={PROFILE_CONFIG} forceVisible />}
    </>
  );

  return (
    <div
      aria-label="Laptop display"
      data-active-act={activeAct ?? context.activeAct}
      style={{
        position: 'absolute',
        zIndex: 15,
        left: '50%',
        top: '50%',
        width: 'min(94vw, 1440px, 132vh)',
        maxHeight: 'calc(100vh - 104px)',
        aspectRatio: '1.6 / 1',
        transform: 'translate(-50%, -50%)',
        padding: 'clamp(5px, .8vw, 12px)',
        border: '1px solid rgba(255,255,255,.24)',
        borderRadius: 'clamp(7px, 1vw, 14px)',
        background: 'linear-gradient(145deg, #292929, #000000 38%, #141414)',
        boxShadow: '0 0 54px rgba(255,255,255,.08), 0 32px 100px rgba(0,0,0,.6)',
        opacity,
        pointerEvents: isInteractive ? 'auto' : 'none',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: 4, background: '#000000' }}>
        <div ref={contentRef} style={{ width: '100%', height: 'calc(100% - 68px)', overflow: 'hidden' }}>
          {screenContent}
        </div>
        <InteractivePrompt
          progress={progress}
          scrollToProgress={context.scrollToProgress}
          onRuntimeServiceChange={setRuntimeService}
          onViewChange={setView}
          forceVisible
        />
      </div>
    </div>
  );
}
