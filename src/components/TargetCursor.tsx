import { useEffect, useRef } from 'react';

const TARGET_SELECTOR = '.cursor-target, a[href]:not([aria-disabled="true"]), button:not(:disabled):not([aria-disabled="true"]), [role="button"]:not([aria-disabled="true"])';

export default function TargetCursor() {
  const cursor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return;
    const root = document.documentElement;
    root.classList.add('has-target-cursor');
    const node = cursor.current;
    if (!node) return;

    let raf = 0;
    let latest: PointerEvent | null = null;
    let target: Element | null = null;

    const render = () => {
      raf = 0;
      if (!latest) return;
      const { clientX: x, clientY: y } = latest;
      const underPointer = document.elementFromPoint(x, y);
      const found = underPointer instanceof Element ? underPointer.closest(TARGET_SELECTOR) : null;
      const foundBounds = found instanceof HTMLCanvasElement ? found.dataset.cursorBounds?.split(',').map(Number) : null;
      const insideLanyardCard = foundBounds?.length === 5 && foundBounds.every(Number.isFinite)
        && x >= foundBounds[0] && x <= foundBounds[0] + foundBounds[2]
        && y >= foundBounds[1] && y <= foundBounds[1] + foundBounds[3];
      const nextTarget = found?.closest('.project-accordion__tab')
        ? null
        : found instanceof HTMLCanvasElement
          ? insideLanyardCard ? found : null
          : found;
      if (nextTarget !== target) {
        target = nextTarget;
        node.classList.toggle('is-locked', Boolean(target));
      }

      if (target?.isConnected) {
        const storedBounds = target instanceof HTMLCanvasElement ? target.dataset.cursorBounds?.split(',').map(Number) : null;
        const nativeRect = target.getBoundingClientRect();
        const rect = storedBounds?.length === 5 && storedBounds.every(Number.isFinite)
          ? { left: storedBounds[0], top: storedBounds[1], width: storedBounds[2], height: storedBounds[3] }
          : nativeRect;
        const style = getComputedStyle(target);
        const padding = 6;
        node.style.left = `${rect.left - padding}px`;
        node.style.top = `${rect.top - padding}px`;
        node.style.width = `${rect.width + padding * 2}px`;
        node.style.height = `${rect.height + padding * 2}px`;
        node.style.borderRadius = `${storedBounds?.length === 5 ? storedBounds[4] : parseFloat(style.borderTopLeftRadius) + padding}px`;
      } else {
        const size = 26;
        node.style.left = `${x - size / 2}px`;
        node.style.top = `${y - size / 2}px`;
        node.style.width = `${size}px`;
        node.style.height = `${size}px`;
        node.style.borderRadius = '50%';
      }
      node.classList.add('is-visible');
      if (target instanceof HTMLCanvasElement && !raf) raf = requestAnimationFrame(render);
    };

    const onMove = (event: PointerEvent) => {
      latest = event;
      if (!raf) raf = requestAnimationFrame(render);
    };
    const onLeave = () => {
      latest = null;
      target = null;
      node.classList.remove('is-visible', 'is-locked');
    };
    const onPointerOut = (event: PointerEvent) => { if (!event.relatedTarget) onLeave(); };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerout', onPointerOut);
    window.addEventListener('blur', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerout', onPointerOut);
      window.removeEventListener('blur', onLeave);
      root.classList.remove('has-target-cursor');
    };
  }, []);

  return <span ref={cursor} className="target-cursor" aria-hidden="true"><i /><i /><i /><i /><b /></span>;
}
