import type { ResultsResponse } from '../../shared/api';
import { medalFor } from '../../shared/game/medals';
import type { PuzzleRecord } from '../../shared/game/types';
import { dayNumberFor, nextDayStartsAt } from './days';
import { scoresKey } from './keys';
import { getRun } from './runs';
import type { Run } from './runs';
import { applyStreak, displayStreak, getStats, saveStats } from './stats';
import type { Stats } from './stats';
import type { Store } from './store';

const BUCKET = 5;
const bucketOf = (score: number, size: number): number => Math.floor(score / size) * size;

export const histogram = (
  scores: number[],
  bucketSize = BUCKET
): { bucket: number; count: number }[] => {
  if (scores.length === 0) return [];
  const lo = bucketOf(Math.min(...scores), bucketSize);
  const hi = bucketOf(Math.max(...scores), bucketSize);
  const out: { bucket: number; count: number }[] = [];
  for (let b = lo; b <= hi; b += bucketSize) {
    out.push({ bucket: b, count: scores.filter((s) => bucketOf(s, bucketSize) === b).length });
  }
  return out;
};

/** Share of the other players you strictly beat. Null when nobody else has played. */
export const percentileBeaten = (allScores: number[], yours: number): number | null => {
  if (allScores.length <= 1) return null;
  const lower = allScores.filter((s) => s < yours).length;
  return Math.round((100 * lower) / (allScores.length - 1));
};

export const recordScore = async (store: Store, day: number, userId: string, score: number): Promise<void> => {
  await store.zAdd(scoresKey(day), { member: userId, score });
};

export const finishRun = async (
  store: Store,
  args: { record: PuzzleRecord; run: Run; userId: string; now: Date }
): Promise<Stats> => {
  const { record, run, userId, now } = args;
  await recordScore(store, run.day, userId, run.score);
  const medal = medalFor(run.score, record.mayor.score);
  const stats = applyStreak(await getStats(store, userId), run.day, dayNumberFor(now), medal);
  await saveStats(store, userId, stats);
  return stats;
};

export const buildResults = async (
  store: Store,
  args: { record: PuzzleRecord; run: Run; userId: string | null; now: Date }
): Promise<ResultsResponse> => {
  const { record, run, userId, now } = args;
  const entries = await store.zRange(scoresKey(record.day), 0, -1, { by: 'rank' });
  const ranked = entries.slice().sort((a, b) => b.score - a.score);
  const scores = entries.map((e) => e.score);
  const withYou = userId === null ? [...scores, run.score] : scores;

  const runs = await Promise.all(ranked.slice(0, 10).map((e) => getRun(store, record.day, e.member)));
  const top = ranked.slice(0, 10).map((e, i) => ({ username: runs[i]?.username ?? 'villager', score: e.score }));
  const topTowns = ranked.slice(0, 3).map((e, i) => ({
    username: runs[i]?.username ?? 'villager',
    score: e.score,
    placements: runs[i]?.placements ?? [],
  }));

  const listed = userId !== null && entries.some((e) => e.member === userId);
  const yourRank = listed ? 1 + scores.filter((s) => s > run.score).length : null;
  const today = dayNumberFor(now);
  const stats = userId === null ? null : await getStats(store, userId);

  return {
    day: record.day,
    score: run.score,
    medal: medalFor(run.score, record.mayor.score),
    mayorScore: record.mayor.score,
    mayorPlacements: record.mayor.placements,
    players: entries.length,
    percentile: percentileBeaten(withYou, run.score),
    histogram: histogram(withYou),
    yourBucket: bucketOf(run.score, BUCKET),
    streak: stats ? displayStreak(stats, today) : 0,
    bestStreak: stats?.bestStreak ?? 0,
    yourRank,
    top,
    topTowns,
    tiles: record.tiles,
    nextDayStartsAt: nextDayStartsAt(now).toISOString(),
  };
};
