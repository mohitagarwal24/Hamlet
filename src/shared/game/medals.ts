import { BALANCE } from './balance';
import type { Medal } from './types';

export const medalFor = (score: number, mayorScore: number): Medal => {
  const ratio = mayorScore > 0 ? score / mayorScore : 1;
  const m = BALANCE.medals;
  if (ratio >= m.mayor) return 'mayor';
  if (ratio >= m.gold) return 'gold';
  if (ratio >= m.silver) return 'silver';
  if (ratio >= m.bronze) return 'bronze';
  return 'none';
};
