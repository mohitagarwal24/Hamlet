import { beforeEach, describe, expect, it } from 'vitest';
import type { PuzzleRecord } from '../../shared/game/types';
import { getPuzzleRecord } from './days';
import { emptyCells, initialBoard } from '../../shared/game/board';
import {
  buildLeaderboard,
  buildPreviewResults,
  buildResults,
  finishRun,
  histogram,
  percentileBeaten,
  rankEntries,
  recordFinishedRun,
  recordScore,
} from './leaderboard';
import { getStats } from './stats';
import { createMemoryStore } from './memoryStore';
import { saveRun } from './runs';
import type { Run } from './runs';
import type { Store } from './store';

const NOW = new Date('2026-12-02T12:00:00Z'); // day 3
const runFor = (username: string, score: number, placements: number[]): Run => ({
  day: 3, placements, finished: true, score, username,
});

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
    expect(r.top[0]).toEqual({ rank: 1, username: 'alice', score: 40, you: true });
    expect(r.shared).toBe(false);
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

describe('recordFinishedRun', () => {
  let store: Store;
  let record: PuzzleRecord;
  beforeEach(async () => {
    store = createMemoryStore();
    record = await getPuzzleRecord(store, 3);
  });

  it('records score and streak once, and is safe to call again (self-healing retries)', async () => {
    const run: Run = { day: 3, placements: [1], finished: true, score: 40, username: 'a', startedDay: 3 };
    await saveRun(store, 't2_a', run);
    const first = await recordFinishedRun(store, { record, run, userId: 't2_a', now: NOW });
    expect(first.recorded).toBe(true);
    expect(await store.zScore('day:3:scores', 't2_a')).toBe(40);
    await recordFinishedRun(store, { record, run: first, userId: 't2_a', now: NOW });
    await recordFinishedRun(store, { record, run, userId: 't2_a', now: NOW });
    const stats = await getStats(store, 't2_a');
    expect(stats.played).toBe(1);
    expect(stats.streak).toBe(1);
  });

  it('keeps unranked (claimed) towns off the leaderboard but counts the streak', async () => {
    const run: Run = { day: 3, placements: [1], finished: true, score: 60, username: 'a', startedDay: 3, unranked: true };
    await saveRun(store, 't2_a', run);
    await recordFinishedRun(store, { record, run, userId: 't2_a', now: NOW });
    expect(await store.zCard('day:3:scores')).toBe(0);
    expect((await getStats(store, 't2_a')).streak).toBe(1);
  });

  it('shows unranked players their percentile without a rank', async () => {
    await recordScore(store, 3, 't2_b', 50);
    await saveRun(store, 't2_b', runFor('b', 50, [2]));
    const run: Run = { day: 3, placements: [1], finished: true, score: 60, username: 'a', startedDay: 3, unranked: true, recorded: true };
    const r = await buildResults(store, { record, run, userId: 't2_a', now: NOW });
    expect(r.players).toBe(1);
    expect(r.percentile).toBe(100);
    expect(r.yourRank).toBeNull();
  });
});

describe('buildPreviewResults', () => {
  let store: Store;
  let record: PuzzleRecord;
  beforeEach(async () => {
    store = createMemoryStore();
    record = await getPuzzleRecord(store, 3);
  });
  const validTown = () => emptyCells(initialBoard(record)).slice(0, record.tiles.length);

  it('refuses logged-in players (they use their saved results)', async () => {
    const r = await buildPreviewResults(store, { record, userId: 't2_a', placements: validTown(), now: NOW });
    expect(r).toEqual({ ok: false, reason: 'logged_in' });
  });

  it('refuses incomplete or illegal towns', async () => {
    expect(await buildPreviewResults(store, { record, userId: null, placements: [1, 2], now: NOW })).toEqual({ ok: false, reason: 'invalid' });
  });

  it('never reveals the Mayor’s town or other players’ towns', async () => {
    await recordScore(store, 3, 't2_b', 50);
    await saveRun(store, 't2_b', runFor('b', 50, [2]));
    const r = await buildPreviewResults(store, { record, userId: null, placements: validTown(), now: NOW });
    if (!r.ok) throw new Error('expected ok');
    expect(r.results.mayorPlacements).toEqual([]);
    expect(r.results.topTowns).toEqual([]);
    expect(r.results.mayorScore).toBe(record.mayor.score);
  });
});

describe('rankEntries', () => {
  it('puts the best first and gives tied scores the same rank', () => {
    const ranked = rankEntries([
      { member: 'a', score: 36 },
      { member: 'b', score: 38 },
      { member: 'c', score: 36 },
      { member: 'd', score: 35 },
    ]);
    expect(ranked.map((e) => [e.score, e.rank])).toEqual([
      [38, 1],
      [36, 2],
      [36, 2],
      [35, 4],
    ]);
  });
});

describe('buildLeaderboard', () => {
  let store: Store;
  beforeEach(async () => {
    store = createMemoryStore();
    for (let i = 1; i <= 12; i++) {
      await saveRun(store, `t2_p${i}`, runFor(`p${i}`, 100 - i, [i]));
      await recordScore(store, 3, `t2_p${i}`, 100 - i);
    }
  });

  it('lists everyone, best first, marking your row', async () => {
    const b = await buildLeaderboard(store, { day: 3, userId: 't2_p5' });
    expect(b.players).toBe(12);
    expect(b.rows).toHaveLength(12);
    expect(b.more).toBe(0);
    expect(b.rows[0]).toEqual({ rank: 1, username: 'p1', score: 99, you: false });
    expect(b.rows.filter((r) => r.you).map((r) => r.username)).toEqual(['p5']);
  });

  it('stops at the limit but always includes your own row', async () => {
    const b = await buildLeaderboard(store, { day: 3, userId: 't2_p11', limit: 5 });
    expect(b.rows.map((r) => r.username)).toEqual(['p1', 'p2', 'p3', 'p4', 'p5', 'p11']);
    expect(b.rows.at(-1)).toEqual({ rank: 11, username: 'p11', score: 89, you: true });
    expect(b.more).toBe(6);
  });
});
