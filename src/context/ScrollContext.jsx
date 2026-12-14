import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const ScrollContext = createContext(null);

function computeAct(next) {
  if (next < 0.15) return 1;
  if (next < 0.75) return 2;
  if (next < 0.88) return 3;
  return 4;
}

export function ScrollProvider({ children }) {
  const scrollProgress = useRef(0);
  const [progress, setProgress] = useState(0);
  const [activeAct, setActiveAct] = useState(1);

  const syncProgress = useCallback((nextValue) => {
    const next = Math.min(1, Math.max(0, Number(nextValue) || 0));
    if (Math.abs(next - scrollProgress.current) < 0.0002 && next !== 0 && next !== 1) return;
    scrollProgress.current = next;
    setProgress(next);
    setActiveAct(computeAct(next));
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        syncProgress(window.scrollY / maxScroll);
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [syncProgress]);

  const scrollToProgress = useCallback((target) => {
    const clamped = Math.min(1, Math.max(0, Number(target) || 0));
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: clamped * maxScroll, behavior: 'smooth' });
  }, []);

  const value = useMemo(
    () => ({ scrollProgress, progress, activeAct, scrollToProgress, syncProgress }),
    [progress, activeAct, scrollToProgress, syncProgress],
  );
  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}

export function useScrollContext() {
  const value = useContext(ScrollContext);
  if (!value) throw new Error('useScrollContext must be used inside ScrollProvider');
  return value;
}
