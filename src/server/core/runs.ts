import { applyPlacements, isBuildable } from '../../shared/game/board';
import { scoreBoard } from '../../shared/game/score';
import type { PuzzleRecord } from '../../shared/game/types';
import type { PlaceFailure } from '../../shared/api';
import { runKey } from './keys';
import type { Store } from './store';

export type Run = {
  day: number;
  placements: number[];
  finished: boolean;
  score: number;
  username: string;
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
};

export const placeTile = async (
  store: Store,
  input: { record: PuzzleRecord; userId: string; username: string; cell: number; turn: number }
): Promise<PlaceResult> => {
  const { record, userId, username, cell, turn } = input;
  const existing = await getRun(store, record.day, userId);
  const run: Run = existing ?? { day: record.day, placements: [], finished: false, score: 0, username };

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
