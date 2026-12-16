import { createContext, useCallback, useContext } from 'react';
import type Lenis from 'lenis';

export const LenisContext = createContext<Lenis | null>(null);
export const useLenis = (): Lenis | null => useContext(LenisContext);

/** Scrolls to an element id with Lenis when it is running, and with the browser otherwise. */
export function useScrollToId(): (id: string) => void {
  const lenis = useLenis();
  return useCallback(
    (id: string) => {
      const element = document.getElementById(id);
      if (!element) return;
      if (lenis) lenis.scrollTo(element, { offset: -56, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
      else element.scrollIntoView({ behavior: 'smooth' });
    },
    [lenis],
  );
}