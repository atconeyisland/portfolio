import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import type { Project } from '../content/projects';
import {
  activeFromProgress,
  clamp,
  DESKTOP_STACK,
  hoverEffect,
  MOBILE_STACK,
  nearestIndex,
  progressForIndex,
  stackPose,
  type StackTuning,
} from '../lib/archiveMath';
import { useLenis } from '../lib/smoothScroll';
import { useMedia } from '../lib/useMedia';
import { MaskLine, Reveal } from './Reveal';

const pad = (value: number) => String(value).padStart(2, '0');

type Props = {
  id: string;
  title: string;
  label: string;
  items: Project[];
  variant: 'main' | 'sandbox';
  /** Slug of the file currently open in the window; its folder steps aside while the window is up. */
  hiddenSlug: string | null;
  onOpen: (item: Project, origin: DOMRect) => void;
};

type FileProps = {
  item: Project;
  index: number;
  count: number;
  tuning: StackTuning;
  active: MotionValue<number>;
  hoverPos: MotionValue<number>;
  hoverAmount: MotionValue<number>;
  away: boolean;
  tabStop: boolean;
  buttonRef: (element: HTMLButtonElement | null) => void;
  onHover: (index: number | null) => void;
  onOpen: Props['onOpen'];
};

function StackFile({ item, index, count, tuning, active, hoverPos, hoverAmount, away, tabStop, buttonRef, onHover, onOpen }: FileProps) {
  // One derived pose per file per frame; every style value below is a cheap read of it. No React re-render happens on scroll.
  const pose = useTransform([active, hoverPos, hoverAmount], ([a = 0, hp = 0, amount = 0]: number[]) => {
    const base = stackPose(index - a, tuning);
    const hover = hoverEffect(index, hp, amount);
    return {
      x: base.x + hover.part * tuning.part,
      y: base.y,
      z: base.z + hover.lift * tuning.hoverZ,
      rotateY: base.rotateY * (1 - hover.lift * tuning.hoverFlatten),
      scale: 1 + hover.lift * 0.045,
      opacity: base.opacity + (1 - base.opacity) * hover.lift,
      shade: base.shade * (1 - hover.lift),
      zIndex: Math.round(200 - Math.abs(index - a) * 10 + hover.lift * 150),
      lift: hover.lift,
    };
  });
  const transform = useTransform(pose, (p) => `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, ${p.z.toFixed(2)}px) rotateY(${p.rotateY.toFixed(2)}deg) scale(${p.scale.toFixed(4)})`);
  const opacity = useTransform(pose, (p) => p.opacity);
  const zIndex = useTransform(pose, (p) => p.zIndex);
  const shade = useTransform(pose, (p) => p.shade);
  const pointerEvents = useTransform(pose, (p): 'auto' | 'none' => (p.opacity < 0.2 ? 'none' : 'auto'));

  return (
    <motion.div role="listitem" className={`stack-file tone-${item.color}`} style={{ transform, opacity, zIndex, pointerEvents }}>
      <button
        ref={buttonRef}
        type="button"
        className={`file ${away ? 'is-away' : ''}`}
        tabIndex={tabStop ? 0 : -1}
        aria-label={`${pad(index + 1)} of ${pad(count)}: ${item.title}, ${item.year}`}
        onClick={(event) => onOpen(item, event.currentTarget.getBoundingClientRect())}
        onFocus={() => onHover(index)}
        onBlur={() => onHover(null)}
        onPointerEnter={(event: PointerEvent) => event.pointerType === 'mouse' && onHover(index)}
        onPointerLeave={(event: PointerEvent) => event.pointerType === 'mouse' && onHover(null)}
      >
        <span className="file__tab mono" aria-hidden="true">FILE {pad(index + 1)}</span>
        <span className="file__body">
          <span className="file__title">{item.title}</span>
        </span>
        <span className="file__lip">
          <span className="file__open mono">OPEN</span>
          <span className="file__go" aria-hidden="true">
            ↗
          </span>
        </span>
      </button>
      <motion.span className="stack-file__shade" style={{ opacity: shade }} aria-hidden="true" />
    </motion.div>
  );
}

export default function FileStack({ id, title, label, items, variant, hiddenSlug, onOpen }: Props) {
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const compact = useMedia('(max-width: 720px)');
  const coarse = useMedia('(hover: none)');
  const [filePitch, setFilePitch] = useState(0);
  const baseTuning = compact ? MOBILE_STACK : DESKTOP_STACK;
  const tuning = useMemo(
    () => ({ ...baseTuning, gap: filePitch || baseTuning.gap }),
    [baseTuning, filePitch],
  );
  const count = items.length;

  const sectionRef = useRef<HTMLElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [focus, setFocus] = useState(0);

  useEffect(() => {
    const file = buttons.current[0];
    if (!file) return;
    const updatePitch = () => setFilePitch(file.getBoundingClientRect().width * 0.67 + 20);
    updatePitch();
    const observer = new ResizeObserver(updatePitch);
    observer.observe(file);
    return () => observer.disconnect();
  }, [count]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const rawActive = useTransform(scrollYProgress, (progress) => activeFromProgress(progress, count));
  const active = useSpring(rawActive, { stiffness: 110, damping: 26, mass: 0.8 });
  const rail = useTransform(active, (value) => (count > 1 ? value / (count - 1) : 0));

  useMotionValueEvent(active, 'change', (value) => {
    const next = nearestIndex(value, count);
    setFocus((previous) => (previous === next ? previous : next));
  });

  const hoverTarget = useMotionValue(0);
  const hoverGoal = useMotionValue(0);
  const hoverPos = useSpring(hoverTarget, { stiffness: 280, damping: 32 });
  const hoverAmount = useSpring(hoverGoal, { stiffness: 220, damping: 26 });

  const hover = useCallback(
    (index: number | null) => {
      if (index === null) {
        hoverGoal.set(0);
        return;
      }
      // Starting a fresh hover: teleport the glide position so the lift does not sweep in from file 0.
      if (hoverAmount.get() < 0.02) hoverPos.jump(index);
      hoverTarget.set(index);
      hoverGoal.set(1);
    },
    [hoverAmount, hoverGoal, hoverPos, hoverTarget],
  );

  // No hover on touch: the file nearest the centre stays expanded instead.
  useEffect(() => {
    if (coarse) hover(focus);
  }, [coarse, focus, hover]);

  const scrollToFile = useCallback(
    (index: number) => {
      const section = sectionRef.current;
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY;
      const target = top + progressForIndex(index, count) * (section.offsetHeight - window.innerHeight);
      if (lenis) lenis.scrollTo(target, { duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 3) });
      else window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
    },
    [count, lenis, reduced],
  );

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    const target = event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : step === undefined ? null : clamp(focus + step, 0, count - 1);
    if (target === null) return;
    event.preventDefault();
    scrollToFile(target);
    buttons.current[target]?.focus({ preventScroll: true });
  };

  return (
    <section ref={sectionRef} id={id} className={`stack stack--${variant}`} style={{ height: `calc(100svh + ${(count - 1) * 68}svh)` }}>
      <div className="stack__sticky">
        <header className="stack__head">
          <div>
            <Reveal>
              <p className="eyebrow">{label}</p>
            </Reveal>
            <h2>
              <MaskLine inView>{title}</MaskLine>
            </h2>
          </div>
          <p className="stack__count mono">
            {pad(focus + 1)} <span>/ {pad(count)}</span>
          </p>
        </header>

        <div className="stack__stage" role="list" aria-label={`${title} files`} onKeyDown={onKeyDown}>
          {items.map((item, index) => (
            <StackFile
              key={item.slug}
              item={item}
              index={index}
              count={count}
              tuning={tuning}
              active={active}
              hoverPos={hoverPos}
              hoverAmount={hoverAmount}
              away={hiddenSlug === item.slug}
              tabStop={index === focus}
              buttonRef={(element) => {
                buttons.current[index] = element;
              }}
              onHover={hover}
              onOpen={onOpen}
            />
          ))}
        </div>

        <footer className="stack__hint mono">
          <span>SCROLL TO BROWSE</span>
          <span className="stack__rail" aria-hidden="true">
            <motion.i style={{ scaleX: rail }} />
          </span>
          <span>↑ ↓ SELECT · ENTER OPEN</span>
        </footer>
      </div>
    </section>
  );
}