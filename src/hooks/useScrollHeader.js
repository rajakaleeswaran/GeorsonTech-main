import { useState, useEffect, useRef } from 'react';

const DEFAULT_ENTER_THRESHOLD = 80;
const DEFAULT_EXIT_THRESHOLD = 24;

/**
 * Tracks whether the header should be in its compact/scrolled state using
 * a hysteresis-guarded, requestAnimationFrame-throttled passive scroll listener.
 *
 * - Enters scrolled state when scrollY > enterThreshold (default 80)
 * - Exits scrolled state when scrollY < exitThreshold (default 24)
 * - Avoids redundant state updates/re-renders while inside the hysteresis band.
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
  const isScrolledRef = useRef(isScrolled);

  useEffect(() => {
    let rafId = null;

    const update = () => {
      rafId = null;
      const y = Math.max(0, window.scrollY || window.pageYOffset || 0);
      const next = isScrolledRef.current
        ? y >= exitThreshold
        : y > enterThreshold;

      if (next !== isScrolledRef.current) {
        isScrolledRef.current = next;
        setIsScrolled(next);
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    // Sync once on mount in case initial scroll position differs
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
