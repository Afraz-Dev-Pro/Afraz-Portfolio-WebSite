import { useRef, useState } from 'react';
import ScrollFrameCanvas from './components/canvas/ScrollFrameCanvas.jsx';
import HeroHUD from './components/HeroHUD.jsx';
import ScreenDisplay from './components/screen/ScreenDisplay.jsx';
import { useScrollContext } from './context/ScrollContext.jsx';
import { PROFILE_CONFIG } from './data/portfolioData.js';

const acts = ['HERO_IDLE', 'EXPLODED_HARDWARE', 'DISPLAY_HANDOFF', 'AFRAZ.SYS_BOOT', 'GIT_TELEMETRY', 'RUNTIME_SWITCH', 'SECURE_HANDSHAKE'];
const VIEW_TO_ACT = {
  boot: 4,
  git: 5,
  runtime: 6,
  handshake: 7,
};

export default function App() {
  const heroRef = useRef(null);
  const { progress, activeAct, scrollToProgress, syncProgress } = useScrollContext();
  const [terminalView, setTerminalView] = useState('boot');
  const displayAct = progress >= 0.88 ? (VIEW_TO_ACT[terminalView] ?? activeAct) : activeAct;

  return (
    <main id="portfolio-scroll">
      <section
        ref={heroRef}
        id="portfolio-stage"
        className="relative h-screen w-full overflow-hidden"
        aria-label="Interactive laptop portfolio"
      >
        <ScrollFrameCanvas containerRef={heroRef} onScrollProgress={syncProgress} />
        <HeroHUD progress={progress} profileConfig={PROFILE_CONFIG} scrollToProgress={scrollToProgress} />
        <ScreenDisplay
          progress={progress}
          activeAct={displayAct}
          activeView={terminalView}
          onViewChange={setTerminalView}
        />
        <header className="pointer-events-none absolute inset-x-8 top-[22px] z-20 flex items-center justify-between bg-transparent">
          <div style={{ font: '500 12px JetBrains Mono, monospace', letterSpacing: '.08em', color: '#E2E8F0' }}>
            AFRAZ<span style={{ color: '#E2E8F0' }}>.SYS</span>
          </div>
          <div style={{ font: '10px JetBrains Mono, monospace', letterSpacing: '.12em', color: '#94A3B8' }}>
            SCROLL TO INITIALIZE
          </div>
        </header>
        <footer className="pointer-events-none absolute inset-x-8 bottom-[20px] z-20 flex justify-between bg-transparent font-mono text-[10px] tracking-[0.1em] text-slate-400">
          <span>ACT 0{displayAct} / {acts[displayAct - 1]}</span>
          <span>{String(Math.round(progress * 100)).padStart(2, '0')}%</span>
        </footer>
      </section>
    </main>
  );
}
