import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { experiments, projects, type Project } from '../content/projects';
import { profile } from '../content/profile';
import { hash01 } from '../lib/archiveMath';
import { EASE } from '../lib/motion';
import { useQuests } from '../lib/quests';

const ALL = [...projects, ...experiments];
const CONFETTI = ['#F2EEE6', '#F3D36B', '#E7A9B0', '#E7E1D4'];

type Line = { kind: 'in' | 'out'; text: string };
type Props = { open: boolean; onOpenChange: (open: boolean) => void; onOpenProject: (project: Project) => void };

function Confetti({ seed }: { seed: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => ({
        left: hash01(`c${seed}`, i) * 100,
        delay: hash01(`d${seed}`, i) * 0.5,
        duration: 1.7 + hash01(`t${seed}`, i) * 1.5,
        spin: (hash01(`r${seed}`, i) - 0.5) * 900,
        drift: (hash01(`x${seed}`, i) - 0.5) * 200,
        size: 8 + hash01(`s${seed}`, i) * 10,
        color: CONFETTI[i % CONFETTI.length],
      })),
    [seed],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((piece, i) => (
        <motion.i
          key={i}
          style={{ left: `${piece.left}%`, width: piece.size, height: piece.size * 1.35, background: piece.color }}
          initial={{ y: -40, opacity: 1, rotate: 0 }}
          animate={{ y: '104vh', x: piece.drift, rotate: piece.spin, opacity: [1, 1, 0] }}
          transition={{ duration: piece.duration, delay: piece.delay, ease: [0.3, 0.1, 0.6, 1] }}
        />
      ))}
    </div>
  );
}

export default function Terminal({ open, onOpenChange, onOpenProject }: Props) {
  const { complete } = useQuests();
  const [lines, setLines] = useState<Line[]>([{ kind: 'out', text: 'ARCHIVE TERMINAL / M_1. TYPE HELP.' }]);
  const [value, setValue] = useState('');
  const [burst, setBurst] = useState(0);
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const typingElsewhere = event.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(event.target.tagName) && event.target !== input.current;
      if (event.key === '`' && !event.repeat && !typingElsewhere) {
        event.preventDefault();
        onOpenChange(!open);
      } else if (event.key === 'Escape' && open) onOpenChange(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lines]);

  useEffect(() => {
    if (!burst) return undefined;
    const timer = setTimeout(() => setBurst(0), 3600);
    return () => clearTimeout(timer);
  }, [burst]);

  const run = useCallback(
    (raw: string): string[] => {
      const [command = '', ...rest] = raw.trim().toLowerCase().split(/\s+/);
      const argument = rest.join(' ');
      switch (command) {
        case '':
          return [];
        case 'help':
          return ['help · whoami · ls · open <slug> · theme · play snake · clear · sudo hire me'];
        case 'whoami':
          return [`${profile.name} / ${profile.location}`, profile.openTo];
        case 'ls':
          return [ALL.map((project) => project.slug).join('   ')];
        case 'theme':
          return ['ink #0E0E10 · paper #F2EEE6 · cobalt #2A4BE0 · vermilion #C9452B · moss #9DB04A'];
        case 'open': {
          const project = ALL.find((item) => item.slug === argument);
          if (!project) return [argument ? `open: ${argument}: no such file` : 'usage: open <slug>'];
          onOpenChange(false);
          onOpenProject(project);
          return [`opening ${project.slug}.file`];
        }
        case 'play':
          if (argument !== 'snake') return ['play what? try: play snake'];
          onOpenChange(false);
          onOpenProject(ALL.find((item) => item.slug === 'unindexed') ?? ALL[0]!);
          return ['the unindexed file is warming up'];
        case 'sudo':
          if (argument !== 'hire me') return ['sudo: nice try'];
          complete('terminal');
          setBurst((n) => n + 1);
          return ['permission granted. paperwork in motion.'];
        case 'clear':
          setLines([]);
          return [];
        default:
          return [`${command}: command not found. the terminal is not impressed.`];
      }
    },
    [complete, onOpenChange, onOpenProject],
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const raw = value;
    setValue('');
    cursor.current = -1;
    if (raw.trim()) history.current.unshift(raw);
    const output = run(raw);
    if (raw.trim().toLowerCase() === 'clear') return;
    const entry: Line = { kind: 'in', text: raw };
    setLines((old) => [...old, entry, ...output.map((text): Line => ({ kind: 'out', text }))].slice(-80));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const next = Math.min(history.current.length - 1, Math.max(-1, cursor.current + (event.key === 'ArrowUp' ? 1 : -1)));
    cursor.current = next;
    setValue(next === -1 ? '' : (history.current[next] ?? ''));
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.aside
            className="terminal"
            aria-label="Terminal"
            initial={{ x: '-102%' }}
            animate={{ x: 0, transition: { type: 'spring', stiffness: 260, damping: 32 } }}
            exit={{ x: '-102%', transition: { duration: 0.35, ease: EASE } }}
          >
            <header className="mono">
              <span>M_1 / TERMINAL</span>
              <button onClick={() => onOpenChange(false)} aria-label="Close terminal">
                ×
              </button>
            </header>
            <div className="terminal__log" ref={scroller} data-lenis-prevent>
              {lines.map((line, i) => (
                <p key={i} className={line.kind === 'in' ? 'is-input' : ''}>
                  {line.text}
                </p>
              ))}
            </div>
            <form onSubmit={submit}>
              <label>
                <span aria-hidden="true">&gt;</span>
                <input ref={input} value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={onKeyDown} spellCheck={false} autoComplete="off" aria-label="Command" />
              </label>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
      {burst > 0 && <Confetti seed={burst} />}
    </>
  );
}