import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { motion } from 'framer-motion';
import type { NoteColor, Stroke } from '../content/notes';
import { drawingBytes, drawingIsWithinLimit } from '../lib/archiveMath';
import { EASE } from '../lib/motion';
import { toast } from '../lib/toast';
import type { NoteDraft } from '../lib/useGuestBook';
import { useModal } from '../lib/useModal';

const W = 600;
const H = 300;
const LIMIT = 40_000;
const THROTTLE_MS = 60_000;
const COLORS: NoteColor[] = ['white', 'paper', 'rose', 'butter'];
const BRUSHES = [2, 4, 7];
const INKS = [
  { name: 'Ink', value: '#0E0E10' },
  { name: 'Cobalt', value: '#2A4BE0' },
  { name: 'Vermilion', value: '#C9452B' },
];
const BLOCKED = /\b(idiot|stupid|hate|fuck|shit|bitch|asshole)\b/i;

type Props = { onClose: () => void; onSubmit: (draft: NoteDraft) => Promise<'remote' | 'local'> };

export default function Composer({ onClose, onSubmit }: Props) {
  const dialog = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const approxBytes = useRef(2);
  const drawing = useRef(false);
  const [tab, setTab] = useState<'write' | 'draw'>('write');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [color, setColor] = useState<NoteColor>('rose');
  const [brush, setBrush] = useState(4);
  const [ink, setInk] = useState(INKS[0]!.value);
  const [bytes, setBytes] = useState(2);
  const [busy, setBusy] = useState(false);
  useModal(dialog, onClose);

  const paint = useCallback((stroke: Stroke, from = 0) => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const [first, ...rest] = stroke.points.slice(Math.max(0, from - 1));
    if (!first) return;
    if (stroke.points.length === 1) {
      ctx.beginPath();
      ctx.arc(first[0], first[1], stroke.width / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(first[0], first[1]);
    rest.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.stroke();
  }, []);

  const redraw = useCallback(() => {
    const element = canvas.current;
    const ctx = element?.getContext('2d');
    if (!element || !ctx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    element.width = W * ratio;
    element.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    strokes.current.forEach((stroke) => paint(stroke));
  }, [paint]);

  useEffect(() => {
    if (tab === 'draw') redraw();
  }, [tab, redraw]);

  const syncBytes = () => {
    approxBytes.current = drawingBytes(strokes.current);
    setBytes(approxBytes.current);
  };

  const locate = (event: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const box = event.currentTarget.getBoundingClientRect();
    return [Math.round(((event.clientX - box.left) / box.width) * W * 10) / 10, Math.round(((event.clientY - box.top) / box.height) * H * 10) / 10];
  };

  const onDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (approxBytes.current > LIMIT - 400) {
      toast('That sheet is full. Undo a stroke or clear it.');
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    const stroke: Stroke = { color: ink, width: brush, points: [locate(event)] };
    strokes.current.push(stroke);
    paint(stroke);
  };

  const onMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const stroke = strokes.current[strokes.current.length - 1];
    const point = locate(event);
    const last = stroke?.points[stroke.points.length - 1];
    if (!stroke || !last || Math.hypot(point[0] - last[0], point[1] - last[1]) < 1.5 || approxBytes.current > LIMIT - 100) return;
    stroke.points.push(point);
    approxBytes.current += 12;
    paint(stroke, stroke.points.length - 1);
  };

  const onUp = () => {
    if (!drawing.current) return;
    drawing.current = false;
    syncBytes();
  };

  const undo = () => {
    strokes.current.pop();
    redraw();
    syncBytes();
  };

  const clear = () => {
    strokes.current = [];
    redraw();
    syncBytes();
  };

  const submit = async () => {
    if (honeypot.current?.value) {
      onClose();
      return;
    }
    const waited = Date.now() - Number(localStorage.getItem('archive-last-note') ?? 0);
    if (!message.trim() && strokes.current.length === 0) return toast('Leave a line or a drawing first.');
    if (waited < THROTTLE_MS) return toast('The desk accepts one note each minute.');
    if (BLOCKED.test(`${name} ${message}`)) return toast('That note was returned to sender.');
    if (!drawingIsWithinLimit(strokes.current, LIMIT)) return toast('That drawing is too large. Try fewer strokes.');
    setBusy(true);
    const where = await onSubmit({ name, message, color, drawing: strokes.current });
    localStorage.setItem('archive-last-note', String(Date.now()));
    toast(where === 'remote' ? 'NOTE FILED ON THE WALL.' : 'NOTE FILED / THIS DEVICE ONLY.');
    onClose();
  };

  return (
    <motion.div
      className="scrim"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      onPointerDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        ref={dialog}
        className="composer"
        role="dialog"
        aria-modal="true"
        aria-label="Leave a note on the wall"
        tabIndex={-1}
        initial={{ y: 120, rotate: -3, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 190, damping: 22 } }}
        exit={{ y: 60, rotate: 2, opacity: 0, transition: { duration: 0.3, ease: EASE } }}
      >
        <header className="window__bar mono">
          <span className="window__dots">
            <button className="dot dot--close" onClick={onClose} aria-label="Close composer" />
          </span>
          <b>wall-note.new</b>
          <span />
        </header>
        <div className="composer__tabs mono" role="tablist">
          {(['write', 'draw'] as const).map((value) => (
            <button key={value} role="tab" aria-selected={tab === value} className={tab === value ? 'is-selected' : ''} onClick={() => setTab(value)}>
              {value.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="composer__body">
          <input value={name} maxLength={24} onChange={(event) => setName(event.target.value)} placeholder="Name (optional)" aria-label="Name" data-autofocus />
          {tab === 'write' ? (
            <>
              <textarea value={message} maxLength={280} onChange={(event) => setMessage(event.target.value)} placeholder="Leave a short note…" aria-label="Message" />
              <p className="composer__count mono">{message.length} / 280</p>
            </>
          ) : (
            <>
              <canvas ref={canvas} width={W} height={H} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} aria-label="Drawing area" />
              <div className="composer__tools mono">
                <button type="button" onClick={undo}>
                  UNDO
                </button>
                <button type="button" onClick={clear}>
                  CLEAR
                </button>
                <span className="composer__brushes">
                  {BRUSHES.map((size) => (
                    <button key={size} type="button" className={brush === size ? 'is-picked' : ''} onClick={() => setBrush(size)} aria-label={`Brush size ${size}`}>
                      <i style={{ width: size + 3, height: size + 3 }} />
                    </button>
                  ))}
                  {INKS.map((item) => (
                    <button key={item.value} type="button" className={`ink ${ink === item.value ? 'is-picked' : ''}`} style={{ background: item.value }} onClick={() => setInk(item.value)} aria-label={`${item.name} ink`} />
                  ))}
                </span>
                <span>{Math.round(bytes / 1000)} / 40 KB</span>
              </div>
            </>
          )}
          <div className="composer__colors" role="radiogroup" aria-label="Note colour">
            {COLORS.map((value) => (
              <button key={value} role="radio" aria-checked={color === value} aria-label={value} className={`swatch note--${value} ${color === value ? 'is-picked' : ''}`} onClick={() => setColor(value)} />
            ))}
          </div>
          <input ref={honeypot} className="honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="stamp-button" onClick={() => void submit()} disabled={busy}>
            {busy ? 'FILING…' : 'FILE NOTE ↓'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}