import type { QuestId } from '../lib/quests';
export const questLabels: { id: QuestId; label: string; hint: string }[] = [
  { id: 'bugs', label: 'Bug hunt', hint: 'Three tiny compile errors escaped.' },
  { id: 'terminal', label: 'Terminal', hint: 'The upper-left index has a prompt.' },
  { id: 'snake', label: 'Unindexed file', hint: 'Some files are better played.' },
  { id: 'konami', label: 'Bliss mode', hint: 'A familiar sequence opens a different folder.' },
  { id: 'badge', label: 'Visitor pass', hint: 'The reverse side has more to say.' },
];
