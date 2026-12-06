import type { ResultsResponse } from '../../shared/api';
import type { Medal } from '../../shared/game/types';

export const percentileLine = (r: ResultsResponse): string =>
  r.percentile === null ? "You're the first villager today!" : `You out-built ${r.percentile}% of villagers`;

const MEDAL_LABELS: Record<Medal, string> = {
  none: '',
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
  mayor: 'Out-built the Mayor!',
};

export const medalLabel = (m: Medal): string => MEDAL_LABELS[m];

const pad = (n: number): string => String(n).padStart(2, '0');

export const formatCountdown = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
};

export type CoachStep = 'tap' | 'confirm' | null;

/** First-game guidance: preview a square, then build. Gone after the first placement. */
export const coachStep = (a: { done: boolean; selected: boolean; placed: number }): CoachStep => {
  if (a.done || a.placed > 0) return null;
  return a.selected ? 'confirm' : 'tap';
};

/** "You're #2 of 4 today", or "tied for #2" when someone else on the list has the same score. */
export const rankLine = (rank: number, players: number, rows: { rank: number }[]): string => {
  const tied = rows.filter((r) => r.rank === rank).length > 1;
  return `You’re ${tied ? 'tied for ' : ''}#${rank} of ${players} today`;
};

/** Says whether the list is everyone or only the top of it. */
export const leaderboardLabel = (shown: number, players: number, hidden: number): string =>
  hidden > 0 ? `top ${shown} of ${players}` : `all ${players} ${players === 1 ? 'player' : 'players'}`;
