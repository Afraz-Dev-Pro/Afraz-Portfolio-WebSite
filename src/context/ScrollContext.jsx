import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ScrollContext = createContext(null);

function computeAct(next) {
  if (next < 0.15) return 1;
  if (next < 0.45) return 2;
  if (next < 0.60) return 3;
  if (next < 0.75) return 4;
  if (next < 0.85) return 5;
  if (next < 0.94) return 6;
  return 7;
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
