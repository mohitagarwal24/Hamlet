import { generatePuzzle } from '../../shared/game/generate';
import { solveMayor } from '../../shared/game/mayor';
import type { PuzzleRecord } from '../../shared/game/types';
import { postDayKey, puzzleKey } from './keys';
import type { Store } from './store';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Day 1 is 2026-11-30 (UTC). Days roll over at 00:00 UTC. */
export const LAUNCH_DATE_UTC = Date.UTC(2026, 10, 30);

export const dayNumberFor = (now: Date): number =>
  Math.max(1, Math.floor((now.getTime() - LAUNCH_DATE_UTC) / DAY_MS) + 1);

export const nextDayStartsAt = (now: Date): Date =>
  new Date((Math.floor(now.getTime() / DAY_MS) + 1) * DAY_MS);

export const getPuzzleRecord = async (store: Store, day: number): Promise<PuzzleRecord> => {
  const cached = await store.get(puzzleKey(day));
  if (cached) {
    const record: PuzzleRecord = JSON.parse(cached);
    return record;
  }
  const puzzle = generatePuzzle(day);
  const fresh: PuzzleRecord = { ...puzzle, mayor: solveMayor(puzzle) };
  await store.set(puzzleKey(day), JSON.stringify(fresh), { nx: true });
  const stored = await store.get(puzzleKey(day));
  if (!stored) return fresh;
  const record: PuzzleRecord = JSON.parse(stored);
  return record;
};

/** The day a post plays. Posts without a mapping are lazily assigned to today. */
export const resolveDayForPost = async (store: Store, postId: string, now: Date): Promise<number> => {
  const key = postDayKey(postId);
  const existing = await store.get(key);
  if (existing) return Number(existing);
  await store.set(key, String(dayNumberFor(now)), { nx: true });
  return Number((await store.get(key)) ?? dayNumberFor(now));
};
