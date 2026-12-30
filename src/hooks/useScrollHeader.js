import { useState, useEffect } from 'react';

const DEFAULT_ENTER_THRESHOLD = 80;
const DEFAULT_EXIT_THRESHOLD = 24;

/**
 * Tracks whether the header should be in its compact/scrolled state using
 * a hysteresis-guarded, requestAnimationFrame-throttled passive scroll listener.
 *
 * - Enters scrolled state when scrollY > enterThreshold (default 80)
 * - Exits scrolled state when scrollY < exitThreshold (default 24)
 */
export function useScrollHeader({
  enterThreshold = DEFAULT_ENTER_THRESHOLD,
  exitThreshold = DEFAULT_EXIT_THRESHOLD,
} = {}) {
  const [isScrolled, setIsScrolled] = useState(() => {
    if (typeof window === 'undefined') return false;
    const y = Math.max(0, window.scrollY || window.pageYOffset || 0);
    return y > enterThreshold;
  });

  useEffect(() => {
    let rafId = null;

    const update = () => {
      rafId = null;
      const y = Math.max(0, window.scrollY || window.pageYOffset || 0);
      setIsScrolled((prev) => {
        if (!prev && y > enterThreshold) return true;
        if (prev && y < exitThreshold) return false;
        return prev;
      });
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    // Sync initial state in case the page opens scrolled down
    update();

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  }, [enterThreshold, exitThreshold]);

  return isScrolled;
}

export default useScrollHeader;
