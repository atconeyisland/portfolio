import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { questLabels } from '../content/quests';
import { BUGS_REQUIRED, QUEST_IDS, QuestContext, type QuestApi, type QuestId } from '../lib/quests';
import { readJson, writeJson } from '../lib/storage';
import { toast } from '../lib/toast';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const BLISS_MS = 20_000;
const isQuestId = (value: unknown): value is QuestId => QUEST_IDS.includes(value as QuestId);

export default function QuestProvider({ children }: { children: ReactNode }) {
  const [completed, setCompleted] = useState<QuestId[]>(() => readJson<unknown[]>('archive-quests', []).filter(isQuestId));
  const [squashed, setSquashed] = useState<string[]>(() => readJson<string[]>('archive-bugs', []));
  const [panelOpen, setPanelOpen] = useState(false);
  const [finale, setFinale] = useState(false);
  const announced = useRef(new Set<QuestId>(completed));

  const complete = useCallback((id: QuestId) => setCompleted((old) => (old.includes(id) ? old : [...old, id])), []);
  const squash = useCallback((bugId: string) => setSquashed((old) => (old.includes(bugId) ? old : [...old, bugId])), []);

  useEffect(() => writeJson('archive-quests', completed), [completed]);
  useEffect(() => writeJson('archive-bugs', squashed), [squashed]);

  useEffect(() => {
    if (squashed.length >= BUGS_REQUIRED) complete('bugs');
  }, [squashed, complete]);

  useEffect(() => {
    for (const id of completed) {
      if (announced.current.has(id)) continue;
      announced.current.add(id);
      toast(`STAMPED / ${questLabels.find((quest) => quest.id === id)?.label.toUpperCase() ?? id}`);
    }
    if (completed.length === QUEST_IDS.length && !localStorage.getItem('archive-finale')) {
      writeJson('archive-finale', true);
      const timer = setTimeout(() => setFinale(true), 1400);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [completed]);

  useEffect(() => {
    let progress = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(event.target.tagName)) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      progress = key === KONAMI[progress] ? progress + 1 : key === KONAMI[0] ? 1 : 0;
      if (progress < KONAMI.length) return;
      progress = 0;
      document.documentElement.classList.add('bliss');
      toast('BLISS MODE / 20 SECONDS', 3000);
      complete('konami');
      clearTimeout(timer);
      timer = setTimeout(() => document.documentElement.classList.remove('bliss'), BLISS_MS);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearTimeout(timer);
      document.documentElement.classList.remove('bliss');
    };
  }, [complete]);

  const api = useMemo<QuestApi>(
    () => ({ completed, squashed, panelOpen, finale, complete, squash, setPanelOpen, closeFinale: () => setFinale(false) }),
    [completed, squashed, panelOpen, finale, complete, squash],
  );
  return <QuestContext.Provider value={api}>{children}</QuestContext.Provider>;
}