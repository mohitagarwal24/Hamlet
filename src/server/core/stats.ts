import type { Medal } from '../../shared/game/types';
import { RETENTION_SECONDS, statsKey } from './keys';
import type { Store } from './store';

export type Stats = { streak: number; bestStreak: number; lastDay: number; played: number; golds: number };

export const ZERO_STATS: Stats = { streak: 0, bestStreak: 0, lastDay: 0, played: 0, golds: 0 };

/**
 * Updates stats for a finished run. Only today's puzzle counts, plus yesterday's when the run was
 * started yesterday and finished just after midnight. Opening yesterday's post today does not count.
 */
export const applyStreak = (s: Stats, runDay: number, today: number, medal: Medal, startedDay: number): Stats => {
  const counts = runDay === today || (runDay === today - 1 && startedDay === runDay);
  if (!counts) return s;
  if (runDay <= s.lastDay) return s;
  const streak = runDay === s.lastDay + 1 ? s.streak + 1 : 1;
  return {
    streak,
    bestStreak: Math.max(s.bestStreak, streak),
    lastDay: runDay,
    played: s.played + 1,
    golds: s.golds + (medal === 'gold' || medal === 'mayor' ? 1 : 0),
  };
};

/** The streak to show today: it survives until a full day is missed. */
export const displayStreak = (s: Stats, today: number): number =>
  today - s.lastDay <= 1 ? s.streak : 0;

export const getStats = async (store: Store, userId: string): Promise<Stats> => {
  const raw = await store.hGetAll(statsKey(userId));
  const num = (field: keyof Stats): number => Number(raw[field] ?? 0) || 0;
  return {
    streak: num('streak'),
    bestStreak: num('bestStreak'),
    lastDay: num('lastDay'),
    played: num('played'),
    golds: num('golds'),
  };
};

export const saveStats = async (store: Store, userId: string, s: Stats): Promise<void> => {
  await store.hSet(statsKey(userId), {
    streak: String(s.streak),
    bestStreak: String(s.bestStreak),
    lastDay: String(s.lastDay),
    played: String(s.played),
    golds: String(s.golds),
  });
  // Refreshed on every play: stats of players inactive for 30 days are dropped.
  await store.expire(statsKey(userId), RETENTION_SECONDS);
};
