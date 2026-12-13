import ScrollFrameCanvas from './components/canvas/ScrollFrameCanvas.jsx';
import HeroHUD from './components/HeroHUD.jsx';
import ScreenDisplay from './components/screen/ScreenDisplay.jsx';
import { useScrollContext } from './context/ScrollContext.jsx';
import { PROFILE_CONFIG } from './data/portfolioData.js';

const acts = ['HERO_IDLE', 'EXPLODED_HARDWARE', 'DISPLAY_HANDOFF', 'AFRAZ.SYS_BOOT', 'GIT_TELEMETRY', 'RUNTIME_SWITCH', 'SECURE_HANDSHAKE'];

export default function App() {
  const { progress, activeAct, scrollToProgress } = useScrollContext();
  return (
    <main id="portfolio-scroll">
      <section id="portfolio-stage" aria-label="Interactive laptop portfolio">
        <ScrollFrameCanvas />
        <HeroHUD progress={progress} profileConfig={PROFILE_CONFIG} scrollToProgress={scrollToProgress} />
        <ScreenDisplay progress={progress} activeAct={activeAct} />
        <header style={{ position: 'absolute', inset: '26px 32px auto', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
          <div style={{ font: '500 12px JetBrains Mono, monospace', letterSpacing: '.08em', color: '#E2E8F0' }}>AFRAZ<span style={{ color: '#E2E8F0' }}>.SYS</span></div>
          <div style={{ font: '10px JetBrains Mono, monospace', letterSpacing: '.12em', color: '#64748B' }}>SCROLL TO INITIALIZE</div>
        </header>
        <footer style={{ position: 'absolute', inset: 'auto 32px 24px', zIndex: 2, display: 'flex', justifyContent: 'space-between', font: '10px JetBrains Mono, monospace', letterSpacing: '.1em', color: '#64748B', pointerEvents: 'none' }}>
          <span>ACT 0{activeAct} / {acts[activeAct - 1]}</span><span>{String(Math.round(progress * 100)).padStart(2, '0')}%</span>
        </footer>
      </section>
    </main>
  );
}
