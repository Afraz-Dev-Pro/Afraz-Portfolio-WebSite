import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ScrollFrameCanvas from './components/canvas/ScrollFrameCanvas.jsx';
import HeroHUD from './components/HeroHUD.jsx';
import ScreenDisplay, { getViewForProgress } from './components/screen/ScreenDisplay.jsx';
import { useScrollContext } from './context/ScrollContext.jsx';
import { PROFILE_CONFIG } from './data/portfolioData.js';

gsap.registerPlugin(ScrollTrigger);

const acts = [
  'HERO_IDLE',
  'EXPLODED_HARDWARE',
  'DISPLAY_HANDOFF',
  'AFRAZ.SYS_BOOT',
  'GIT_TELEMETRY',
  'RUNTIME_SWITCH',
  'SECURE_HANDSHAKE',
];

const VIEW_TO_ACT = {
  boot: 4,
  git: 5,
  runtime: 6,
  handshake: 7,
};

const HUD_SECTIONS = [
  { id: 'hardware', label: 'HARDWARE', view: null, min: 0, max: 0.6, target: 0 },
  { id: 'boot', label: 'BOOT', view: 'boot', min: 0.6, max: 0.75, target: 0.74 },
  { id: 'telemetry', label: 'TELEMETRY', view: 'git', min: 0.75, max: 0.85, target: 0.8 },
  { id: 'runtime', label: 'RUNTIME', view: 'runtime', min: 0.85, max: 0.94, target: 0.895 },
  { id: 'handshake', label: 'HANDSHAKE', view: 'handshake', min: 0.94, max: 1.01, target: 0.98 },
];

export default function App() {
  const heroRef = useRef(null);
  const { progress, activeAct, scrollToProgress, syncProgress } = useScrollContext();
  const [overrideView, setOverrideView] = useState(null);

  const scrollView = getViewForProgress(progress);
  const activeView = progress < 0.6 ? 'boot' : overrideView ?? scrollView;
  const displayAct = progress >= 0.6 ? (VIEW_TO_ACT[activeView] ?? activeAct) : activeAct;

  // Clear programmatic view override once smooth scroll reaches the target phase or user manually scrolls.
  useEffect(() => {
    if (overrideView && progress >= 0.6 && scrollView === overrideView) {
      setOverrideView(null);
    }
  }, [overrideView, progress, scrollView]);

  useEffect(() => {
    if (!overrideView) return undefined;
    const clearOverride = () => setOverrideView(null);
    window.addEventListener('wheel', clearOverride, { passive: true, once: true });
    window.addEventListener('touchstart', clearOverride, { passive: true, once: true });
    const timer = setTimeout(clearOverride, 1600);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('wheel', clearOverride);
      window.removeEventListener('touchstart', clearOverride);
    };
  }, [overrideView]);

  const handleHudJump = useCallback(
    (section) => {
      setOverrideView(section.view);
      scrollToProgress(section.target);
    },
    [scrollToProgress],
  );

  useLayoutEffect(() => {
    const playhead = { progress: 0 };
    const tween = gsap.to(playhead, {
      progress: 1,
      ease: 'none',
      onUpdate: () => syncProgress(playhead.progress),
      scrollTrigger: {
        trigger: heroRef.current,
        start: 'top top',
        end: '+=8000',
        scrub: 0.5,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [syncProgress]);

  const progressPct = Math.round(progress * 100);

  return (
    <main id="portfolio-scroll">
      <section
        ref={heroRef}
        id="portfolio-stage"
        className="relative h-screen w-full overflow-hidden"
        aria-label="Interactive laptop portfolio"
      >
        <ScrollFrameCanvas progress={progress} />

        <HeroHUD
          progress={progress}
          profileConfig={PROFILE_CONFIG}
          scrollToProgress={scrollToProgress}
        />

        <ScreenDisplay
          progress={progress}
          activeAct={displayAct}
          activeView={activeView}
          onViewChange={setOverrideView}
        />

        {/* Top Chrome + Floating Scroll-Progress HUD */}
        <header className="pointer-events-none absolute inset-x-3 top-2.5 z-40 flex flex-col gap-1.5 bg-transparent sm:inset-x-6 sm:top-3.5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center justify-between md:justify-start md:gap-3">
            <button
              type="button"
              onClick={() => handleHudJump(HUD_SECTIONS[0])}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0a1428]/60 px-3 py-1 font-mono text-[11px] font-medium tracking-[0.1em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl transition hover:border-[#38bdf8]/45"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]" />
              AFRAZ<span className="text-[#38bdf8]">.SYS</span>
            </button>

            <span className="rounded-full border border-white/10 bg-[#0a1428]/60 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl md:hidden">
              {String(progressPct).padStart(2, '0')}%
            </span>
          </div>

          {/* Minimal Floating Scroll-Progress HUD */}
          <nav
            aria-label="Section scroll navigation"
            className="pointer-events-auto relative mx-auto flex max-w-full items-center gap-0 overflow-x-auto rounded-full border border-white/10 bg-[#0a1428]/65 px-1 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_12px_32px_rgba(0,0,0,0.4)] backdrop-blur-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-0.5 sm:px-1.5"
          >
            {HUD_SECTIONS.map((section, idx) => {
              const isCurrent =
                progress >= section.min &&
                (progress < section.max || (section.id === 'handshake' && progress >= 0.94));
              return (
                <div key={section.id} className="flex items-center">
                  <button
                    type="button"
                    onClick={() => handleHudJump(section)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[7.5px] font-medium tracking-[0.04em] transition sm:px-3 sm:text-[10px] sm:tracking-[0.12em] ${
                      isCurrent
                        ? 'border border-[#38bdf8]/45 bg-[#38bdf8]/20 text-white shadow-[0_0_14px_rgba(56,189,248,0.28)]'
                        : 'border border-transparent text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
                    }`}
                  >
                    {section.label}
                  </button>
                  {idx < HUD_SECTIONS.length - 1 && (
                    <span className="select-none px-0 text-[7px] text-slate-600 sm:px-0.5 sm:text-[9px]" aria-hidden="true">
                      ·
                    </span>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#0a1428]/60 px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl md:flex">
            <span className="text-slate-400">SCROLL</span>
            <span className="font-semibold tabular-nums text-[#22d3ee]">
              {String(progressPct).padStart(2, '0')}%
            </span>
          </div>
        </header>

        {/* Bottom Telemetry Status Strip */}
        <footer className="pointer-events-none absolute inset-x-4 bottom-2.5 z-30 flex items-center justify-between bg-transparent font-mono text-[10px] tracking-[0.1em] text-slate-400 sm:inset-x-8 sm:bottom-3.5">
          <span>
            ACT 0{displayAct} / {acts[displayAct - 1]}
          </span>
          <span className="tabular-nums text-slate-300">
            {String(progressPct).padStart(2, '0')}%
          </span>
        </footer>
      </section>
    </main>
  );
}
