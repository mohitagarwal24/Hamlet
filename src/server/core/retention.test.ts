import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyCells, initialBoard } from '../../shared/game/board';
import type { PuzzleRecord } from '../../shared/game/types';
import { getPuzzleRecord } from './days';
import { dayPostKey, postDayKey, shareThreadKey } from './keys';
import { recordScore } from './leaderboard';
import { createMemoryStore } from './memoryStore';
import { forgetPost } from './posts';
import { getRun, placeTile } from './runs';
import { ZERO_STATS, getStats, saveStats } from './stats';
import type { Store } from './store';

const DAY_MS = 86_400_000;
const START = new Date('2026-12-02T12:00:00Z');
let store: Store;
let record: PuzzleRecord;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(START);
  store = createMemoryStore();
  record = await getPuzzleRecord(store, 3);
});

afterEach(() => {
  vi.useRealTimers();
});

const later = (days: number) => vi.setSystemTime(new Date(START.getTime() + days * DAY_MS));

describe('player data expires within 30 days', () => {
  it('drops runs (user id + username) after 30 days', async () => {
    const cell = emptyCells(initialBoard(record))[0] ?? 0;
    await placeTile(store, { record, userId: 't2_a', username: 'a', cell, turn: 0, now: START });
    later(29);
    expect(await getRun(store, 3, 't2_a')).not.toBeNull();
    later(31);
    expect(await getRun(store, 3, 't2_a')).toBeNull();
  });

  it('drops a day’s leaderboard after 30 days', async () => {
    await recordScore(store, 3, 't2_a', 40);
    later(31);
    expect(await store.zCard('day:3:scores')).toBe(0);
  });

  it('drops stats 30 days after the last play, refreshed by each play', async () => {
    await saveStats(store, 't2_a', { ...ZERO_STATS, streak: 2, bestStreak: 5, lastDay: 3, played: 9 });
    later(20);
    await saveStats(store, 't2_a', { ...ZERO_STATS, streak: 3, bestStreak: 5, lastDay: 23, played: 10 });
    later(45);
    expect((await getStats(store, 't2_a')).played).toBe(10);
    later(51);
    expect(await getStats(store, 't2_a')).toEqual(ZERO_STATS);
  });
});

describe('forgetPost', () => {
  it('removes everything stored about a deleted post', async () => {
    await store.set(postDayKey('t3_gone'), '3');
    await store.set(shareThreadKey('t3_gone'), 't1_thread');
    await store.set(dayPostKey(3), 't3_gone');
    await forgetPost(store, 't3_gone');
    expect(await store.get(postDayKey('t3_gone'))).toBeUndefined();
    expect(await store.get(shareThreadKey('t3_gone'))).toBeUndefined();
    expect(await store.get(dayPostKey(3))).toBeUndefined();
  });

  it('keeps the day’s post pointer when another post was deleted', async () => {
    await store.set(postDayKey('t3_extra'), '3');
    await store.set(dayPostKey(3), 't3_daily');
    await forgetPost(store, 't3_extra');
    expect(await store.get(dayPostKey(3))).toBe('t3_daily');
  });
});
