import { useState } from 'react';
import { PROFILE_CONFIG, projects, telemetryFallback } from '../../data/portfolioData.js';
import { useScrollContext } from '../../context/ScrollContext.jsx';
import BootTerminal from './BootTerminal.jsx';
import GitReleaseLog from './GitReleaseLog.jsx';
import HandshakeCard from './HandshakeCard.jsx';
import InteractivePrompt from './InteractivePrompt.jsx';
import RuntimeSwitcher from './RuntimeSwitcher.jsx';

export function getViewForProgress(progress) {
  if (progress < 0.75) return 'boot';
  if (progress < 0.85) return 'git';
  if (progress < 0.94) return 'runtime';
  return 'handshake';
}

/**
 * Pixel-sharp glassmorphic HTML phase panel, entering at the end of the 0%–60% hardware sequence.
 * Only mounts the active phase so inactive cross-origin frames/controls never intercept pointer events or bleed across layers.
 */
export default function ScreenDisplay({
  children,
  progress: progressProp,
  activeAct,
  activeView: activeViewProp,
  onViewChange,
}) {
  const context = useScrollContext();
  const progress = progressProp ?? context.progress;
  const [internalView, setInternalView] = useState(() => getViewForProgress(progress));
  const [runtimeService, setRuntimeService] = useState('android-runtime.service');

  const scrollView = getViewForProgress(progress);
  const view = activeViewProp ?? (progress >= 0.6 ? scrollView : internalView);
  const setView = onViewChange ?? setInternalView;

  const entryProgress = progress < 0.6 ? 0 : Math.min(1, Math.max(0, (progress - 0.6) / 0.04));
  const isVisible = progress >= 0.6;

  if (!isVisible) return null;

  const translateYOffset = (1 - entryProgress) * 14;
  const scaleFactor = 0.97 + entryProgress * 0.03;

  const screenContent = children ?? (
    <>
      {view === 'boot' && (
        <BootTerminal
          progress={progress}
          profileConfig={PROFILE_CONFIG}
          showStaticPrompt={false}
          forceVisible
          isActive
        />
      )}
      {view === 'git' && (
        <GitReleaseLog
          progress={progress}
          projects={projects}
          telemetry={telemetryFallback}
          profileConfig={PROFILE_CONFIG}
          forceVisible
          isActive
        />
      )}
      {view === 'runtime' && (
        <RuntimeSwitcher
          progress={progress}
          projects={projects}
          activeService={runtimeService}
          onServiceChange={setRuntimeService}
          forceVisible
          isActive
        />
      )}
      {view === 'handshake' && (
        <HandshakeCard
          progress={progress}
          profileConfig={PROFILE_CONFIG}
          forceVisible
          isActive
        />
      )}
    </>
  );

  return (
    <div
      aria-label="Laptop display"
      data-active-act={activeAct ?? context.activeAct}
      data-active-phase={view}
      className="pointer-events-auto absolute left-1/2 top-[53%] z-20 flex h-[calc(100vh-118px)] w-[94vw] max-w-[1400px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0a1428]/55 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_0_60px_rgba(56,189,248,0.08),0_32px_100px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:p-2 md:top-[51.5%] md:h-auto md:max-h-[calc(100vh-112px)] md:w-[min(94vw,1380px,130vh)] md:aspect-[1.6/1]"
      style={{
        opacity: entryProgress,
        transform: `translate(-50%, calc(-50% + ${translateYOffset.toFixed(2)}px)) scale(${scaleFactor.toFixed(4)})`,
      }}
    >
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0a1428]/45">
        <div
          key={children ? 'custom' : view}
          className="animate-runtime-swap pointer-events-auto relative z-20 min-h-0 flex-1 overflow-hidden"
        >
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
