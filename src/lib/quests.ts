import { createContext, useContext } from 'react';

export const QUEST_IDS = ['bugs', 'terminal', 'snake', 'konami', 'badge'] as const;
export type QuestId = (typeof QUEST_IDS)[number];
export const BUGS_REQUIRED = 3;

export type QuestApi = {
  completed: QuestId[];
  squashed: string[];
  panelOpen: boolean;
  finale: boolean;
  complete: (id: QuestId) => void;
  squash: (bugId: string) => void;
  setPanelOpen: (open: boolean) => void;
  closeFinale: () => void;
};

export const QuestContext = createContext<QuestApi | null>(null);

export function useQuests(): QuestApi {
  const api = useContext(QuestContext);
  if (!api) throw new Error('useQuests must be used inside <QuestProvider>');
  return api;
}