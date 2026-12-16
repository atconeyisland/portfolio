'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import './FlipCard.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const snap = (degrees) => Math.round(degrees / 180) * 180;
const isBack = (degrees) => Math.abs(Math.round(degrees / 180)) % 2 === 1;

export default function FlipCard({ front = null, back = null, flipped, onFlipChange, ariaLabel = 'Flip card', className = '' }) {
  const reduce = useReducedMotion();
  const controlled = flipped !== undefined;
  const [inner, setInner] = useState(false);
  const [dragging, setDragging] = useState(false);
  const shown = controlled ? flipped : inner;
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const grip = useRef(null);
  const spin = useRef(null);
  const target = useRef(shown ? 180 : 0);
  const turn = useMotionValue(shown ? 180 : 0);
  const tiltX = useSpring(0, { stiffness: 240, damping: 24, mass: .6 });
  const tiltY = useSpring(0, { stiffness: 240, damping: 24, mass: .6 });
  const lift = useSpring(1, { stiffness: 320, damping: 26 });
  const sheen = useSpring(0, { stiffness: 320, damping: 26 });
  const gx = useSpring(50, { stiffness: 240, damping: 24 });
  const gy = useSpring(50, { stiffness: 240, damping: 24 });
  const sumY = useTransform([turn, tiltY], ([rotation, tilt]) => rotation + tilt);
  const rotateY = useMotionTemplate`perspective(1100px) scale(${lift}) rotateX(${tiltX}deg) rotateY(${sumY}deg)`;
  const gxPct = useMotionTemplate`${gx}%`;
  const gyPct = useMotionTemplate`${gy}%`;

  const settle = (degrees, velocity = 0, instant = false) => {
    spin.current?.stop();
    target.current = degrees;
    if (instant || reduce) turn.jump(degrees);
    else spin.current = animate(turn, degrees, { type: 'spring', stiffness: 170, damping: 20, velocity, restDelta: .05 });
    const next = isBack(degrees);
    if (next === shownRef.current) return;
    shownRef.current = next;
    if (!controlled) setInner(next);
    onFlipChange?.(next);
  };
  const flip = () => settle(isBack(target.current) ? target.current - 180 : target.current + 180);
  const rest = () => { tiltX.set(0); tiltY.set(0); sheen.set(0); lift.set(1); };

  useEffect(() => {
    if (!controlled || isBack(target.current) === flipped) return;
    target.current = isBack(target.current) ? target.current - 180 : target.current + 180;
    if (reduce) turn.jump(target.current);
    else spin.current = animate(turn, target.current, { type: 'spring', stiffness: 170, damping: 20, restDelta: .05 });
  }, [flipped, controlled, reduce, turn]);
  useEffect(() => () => spin.current?.stop(), []);

  const onPointerDown = (event) => {
    if (event.button !== 0 || grip.current) return;
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* capture may be unavailable */ }
    spin.current?.stop();
    grip.current = { id: event.pointerId, x: event.clientX, base: turn.get(), moved: false, history: [] };
    if (!reduce) lift.set(.985);
  };
  const onPointerMove = (event) => {
    const gesture = grip.current;
    if (gesture?.id === event.pointerId) {
      const distance = event.clientX - gesture.x;
      if (!gesture.moved) {
        if (Math.abs(distance) < (event.pointerType === 'touch' ? 8 : 4) || reduce) return;
        gesture.moved = true;
        setDragging(true); lift.set(1.025); tiltX.set(0); tiltY.set(0); sheen.set(0);
      }
      const degrees = gesture.base + distance / Math.max(1, event.currentTarget.getBoundingClientRect().width) * 180;
      turn.set(degrees);
      const now = performance.now();
      gesture.history.push({ time: now, degrees });
      while (gesture.history.length > 2 && now - gesture.history[0].time > 90) gesture.history.shift();
      return;
    }
    if (reduce || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const py = clamp((event.clientY - rect.top) / rect.height, 0, 1);
    tiltX.set((.5 - py) * 10); tiltY.set((px - .5) * 10);
    gx.set(px * 100); gy.set(py * 100); sheen.set(1);
  };
  const release = (event, cancelled = false) => {
    const gesture = grip.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    grip.current = null;
    try { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* pointer already released */ }
    setDragging(false);
    if (event.pointerType === 'touch' || !event.currentTarget.matches(':hover')) rest();
    else lift.set(1.025);
    if (!gesture.moved) { if (!cancelled) flip(); return; }
    const now = performance.now();
    const a = gesture.history[0]; const b = gesture.history.at(-1);
    const velocity = !cancelled && a && b && b.time > a.time && now - b.time < 60 ? ((b.degrees - a.degrees) / (b.time - a.time)) * 1000 : 0;
    const current = turn.get();
    const destination = cancelled ? target.current : clamp(snap(current + velocity * .16), snap(current) - 180, snap(current) + 180);
    settle(destination, velocity);
  };
  const style = { transform: reduce ? undefined : rotateY, '--flip-x': gxPct, '--flip-y': gyPct, '--flip-sheen': sheen };

  return <div className={`flip-card${className ? ` ${className}` : ''}`} role="button" tabIndex={0} aria-pressed={shown} aria-label={ariaLabel} data-flipped={shown} data-fade={reduce ? (shown ? 'back' : 'front') : undefined} data-dragging={dragging || undefined}
    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={(event) => release(event)} onPointerCancel={(event) => release(event, true)} onLostPointerCapture={(event) => release(event, true)}
    onPointerLeave={() => { if (!grip.current) rest(); }} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!event.repeat) flip(); } }} onClick={(event) => { if (event.detail === 0) flip(); }} onDragStart={(event) => event.preventDefault()}>
    <motion.div className="flip-card__rotor" style={style}>
      <div className="flip-card__face flip-card__face--front" aria-hidden={shown} inert={shown}>{front}<span className="flip-card__glare" aria-hidden="true" /></div>
      <div className="flip-card__face flip-card__face--back" aria-hidden={!shown} inert={!shown}>{back}<span className="flip-card__glare" aria-hidden="true" /></div>
    </motion.div>
  </div>;
}
