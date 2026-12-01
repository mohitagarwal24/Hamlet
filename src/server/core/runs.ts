import { applyPlacements, isBuildable } from '../../shared/game/board';
import { scoreBoard } from '../../shared/game/score';
import type { PuzzleRecord } from '../../shared/game/types';
import type { PlaceFailure } from '../../shared/api';
import { dayNumberFor } from '../../shared/days';
import { RETENTION_SECONDS, runKey } from './keys';
import type { Store } from './store';

export type Run = {
  day: number;
  placements: number[];
  finished: boolean;
  score: number;
  username: string;
  /** Day number when the first tile was placed; decides whether a late finish still counts for the streak. */
  startedDay?: number;
  /** Score and streak have been recorded (finishRun completed). */
  recorded?: boolean;
  /** Claimed from a logged-out practice run: counts for the streak, never ranked. */
  unranked?: boolean;
};

export type PlaceResult =
  | { ok: true; run: Run; justFinished: boolean }
  | { ok: false; reason: PlaceFailure; run: Run | null };

export const getRun = async (store: Store, day: number, userId: string): Promise<Run | null> => {
  const raw = await store.get(runKey(day, userId));
  if (!raw) return null;
  const run: Run = JSON.parse(raw);
  return run;
};

export const saveRun = async (store: Store, userId: string, run: Run): Promise<void> => {
  await store.set(runKey(run.day, userId), JSON.stringify(run));
  await store.expire(runKey(run.day, userId), RETENTION_SECONDS);
};

export const placeTile = async (
  store: Store,
  input: { record: PuzzleRecord; userId: string; username: string; cell: number; turn: number; now: Date }
): Promise<PlaceResult> => {
  const { record, userId, username, cell, turn, now } = input;
  const existing = await getRun(store, record.day, userId);
  const run: Run = existing ?? {
    day: record.day,
    placements: [],
    finished: false,
    score: 0,
    username,
    startedDay: dayNumberFor(now),
  };

  // A retry of the last accepted placement (double tap, network retry) succeeds without changes.
  if (turn === run.placements.length - 1 && run.placements[turn] === cell) {
    return { ok: true, run, justFinished: false };
  }
  if (run.finished) return { ok: false, reason: 'finished', run: existing };
  if (turn !== run.placements.length) return { ok: false, reason: 'stale_turn', run: existing };
  if (!isBuildable(applyPlacements(record, run.placements), cell)) {
    return { ok: false, reason: 'not_buildable', run: existing };
  }

  const placements = [...run.placements, cell];
  const finished = placements.length === record.tiles.length;
  const score = scoreBoard(applyPlacements(record, placements), record.rule).total;
  const next: Run = { ...run, placements, finished, score };
  await saveRun(store, userId, next);
  return { ok: true, run: next, justFinished: finished };
};

/**
 * Saves a finished town played while logged out, once, if valid and complete. It is unranked:
 * logged-out players see the whole sequence and can restart, so it must not top the leaderboard.
 */
export const claimRun = async (
  store: Store,
  input: { record: PuzzleRecord; userId: string; username: string; placements: number[]; now: Date }
): Promise<{ ok: boolean; run: Run | null }> => {
  const { record, userId, username, placements, now } = input;
  const existing = await getRun(store, record.day, userId);
  if (existing) return { ok: false, run: existing };
  if (placements.length !== record.tiles.length) return { ok: false, run: null };
  let score: number;
  try {
    score = scoreBoard(applyPlacements(record, placements), record.rule).total;
  } catch {
    return { ok: false, run: null };
  }
  const run: Run = {
    day: record.day,
    placements,
    finished: true,
    score,
    username,
    startedDay: dayNumberFor(now),
    unranked: true,
  };
  await saveRun(store, userId, run);
  return { ok: true, run };
};
