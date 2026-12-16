import { useEffect, useRef, type RefObject } from 'react';
import { useLenis } from './smoothScroll';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not(.honeypot),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Everything a dialog needs: scroll lock, Escape to close, a single focus trap, and focus returned to the trigger.
 * Escape is claimed in the capture phase so a dialog never closes something underneath it as well.
 */
export function useModal(ref: RefObject<HTMLElement>, onClose: () => void): void {
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  const closeRef = useRef(onClose);

  useEffect(() => {
    lenisRef.current = lenis;
    closeRef.current = onClose;
  });

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lenisRef.current?.stop();
    document.body.style.overflow = 'hidden';
    (root.querySelector<HTMLElement>('[data-autofocus]') ?? root).focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const nodes = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      const inside = root.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || !inside || document.activeElement === root)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = '';
      lenisRef.current?.start();
      trigger?.focus({ preventScroll: true });
    };
  }, [ref]);
}