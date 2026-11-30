import { beforeEach, describe, expect, it } from 'vitest';
import type { PuzzleRecord } from '../../shared/game/types';
import { getPuzzleRecord } from './days';
import { buildResults, finishRun, histogram, percentileBeaten, recordScore } from './leaderboard';
import { createMemoryStore } from './memoryStore';
import { saveRun } from './runs';
import type { Run } from './runs';
import type { Store } from './store';

const NOW = new Date('2026-12-02T12:00:00Z'); // day 3

describe('histogram', () => {
  it('builds contiguous buckets including empty ones', () => {
    expect(histogram([12, 14, 31], 5)).toEqual([
      { bucket: 10, count: 2 },
      { bucket: 15, count: 0 },
      { bucket: 20, count: 0 },
      { bucket: 25, count: 0 },
      { bucket: 30, count: 1 },
    ]);
    expect(histogram([], 5)).toEqual([]);
  });
});

describe('percentileBeaten', () => {
  it('is null when you are the only player', () => {
    expect(percentileBeaten([40], 40)).toBeNull();
  });

  it('counts only strictly lower scores among the other players', () => {
    expect(percentileBeaten([30, 40, 40, 50], 40)).toBe(33);
    expect(percentileBeaten([10, 20, 30], 30)).toBe(100);
    expect(percentileBeaten([10, 20, 30], 10)).toBe(0);
  });
});

describe('results', () => {
  let store: Store;
  let record: PuzzleRecord;
  const runFor = (username: string, score: number, placements: number[]): Run => ({
    day: 3, placements, finished: true, score, username,
  });

  beforeEach(async () => {
    store = createMemoryStore();
    record = await getPuzzleRecord(store, 3);
  });

  it('reports a lone first player', async () => {
    const run = runFor('alice', 40, [1, 2, 3]);
    await saveRun(store, 't2_alice', run);
    const stats = await finishRun(store, { record, run, userId: 't2_alice', now: NOW });
    expect(stats.streak).toBe(1);
    const r = await buildResults(store, { record, run, userId: 't2_alice', now: NOW });
    expect(r.players).toBe(1);
    expect(r.percentile).toBeNull();
    expect(r.top[0]).toEqual({ username: 'alice', score: 40 });
    expect(r.yourRank).toBe(1);
    expect(r.streak).toBe(1);
    expect(r.mayorScore).toBe(record.mayor.score);
    expect(r.tiles).toEqual(record.tiles);
    expect(r.nextDayStartsAt).toBe('2026-12-03T00:00:00.000Z');
    expect(r.yourBucket).toBe(40);
  });

  it('ranks multiple players and shows the top towns', async () => {
    const alice = runFor('alice', 30, [1]);
    const bob = runFor('bob', 50, [2]);
    for (const [id, run] of [['t2_alice', alice], ['t2_bob', bob]] as const) {
      await saveRun(store, id, run);
      await finishRun(store, { record, run, userId: id, now: NOW });
    }
    const r = await buildResults(store, { record, run: alice, userId: 't2_alice', now: NOW });
    expect(r.players).toBe(2);
    expect(r.topTowns[0]).toEqual({ username: 'bob', score: 50, placements: [2] });
    expect(r.yourRank).toBe(2);
    expect(r.percentile).toBe(0);
  });

  it('gives logged-out players a percentile without recording them', async () => {
    await recordScore(store, 3, 't2_bob', 50);
    await saveRun(store, 't2_bob', runFor('bob', 50, [2]));
    const guest = runFor('', 60, [4]);
    const r = await buildResults(store, { record, run: guest, userId: null, now: NOW });
    expect(r.players).toBe(1);
    expect(r.percentile).toBe(100);
    expect(r.yourRank).toBeNull();
    expect(r.streak).toBe(0);
  });
});
