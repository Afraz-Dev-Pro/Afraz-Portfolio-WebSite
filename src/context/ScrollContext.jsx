import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const ScrollContext = createContext(null);

export function ScrollProvider({ children }) {
  const scrollProgress = useRef(0);
  const [progress, setProgress] = useState(0);
  const [activeAct, setActiveAct] = useState(1);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const next = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        scrollProgress.current = next;
        setProgress(next);
        setActiveAct(next < 0.10 ? 1 : next < 0.45 ? 2 : next < 0.6 ? 3 : next < 0.75 ? 4 : next < 0.85 ? 5 : next < 0.94 ? 6 : 7);
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);

  const scrollToProgress = useCallback((target) => {
    const clamped = Math.min(1, Math.max(0, Number(target) || 0));
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: clamped * maxScroll, behavior: 'smooth' });
  }, []);

  const value = useMemo(() => ({ scrollProgress, progress, activeAct, scrollToProgress }), [progress, activeAct, scrollToProgress]);
  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}

export function useScrollContext() {
  const value = useContext(ScrollContext);
  if (!value) throw new Error('useScrollContext must be used inside ScrollProvider');
  return value;
}
