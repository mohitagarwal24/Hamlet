import { beforeEach, describe, expect, it } from 'vitest';
import { emptyCells, initialBoard } from '../../shared/game/board';
import { medalFor } from '../../shared/game/medals';
import type { PuzzleRecord } from '../../shared/game/types';
import { getPuzzleRecord } from './days';
import { dayPostKey } from './keys';
import { recordScore } from './leaderboard';
import { createMemoryStore } from './memoryStore';
import { placeTile } from './runs';
import { buildGameState, buildSplash } from './state';
import type { Store } from './store';

const NOW = new Date('2026-12-02T12:00:00Z'); // day 3
let store: Store;
let record: PuzzleRecord;

beforeEach(async () => {
  store = createMemoryStore();
  record = await getPuzzleRecord(store, 3);
});

const playN = async (n: number) => {
  const cells = emptyCells(initialBoard(record));
  for (let turn = 0; turn < n; turn++) {
    await placeTile(store, { record, userId: 't2_a', username: 'a', cell: cells[turn] ?? 0, turn, now: NOW });
  }
};

describe('buildGameState', () => {
  it('reveals only the current tile and the next two before play', async () => {
    const s = await buildGameState(store, { record, userId: 't2_a', username: 'a', now: NOW });
    expect(s.revealed).toEqual(record.tiles.slice(0, 3));
    expect(s.placements).toEqual([]);
    expect(s.loggedIn).toBe(true);
    expect(s.isToday).toBe(true);
    expect(s.totalTiles).toBe(record.tiles.length);
  });

  it('reveals two tiles ahead of the current turn mid-run', async () => {
    await playN(4);
    const s = await buildGameState(store, { record, userId: 't2_a', username: 'a', now: NOW });
    expect(s.placements).toHaveLength(4);
    expect(s.revealed).toEqual(record.tiles.slice(0, 7));
    expect(s.finished).toBe(false);
  });

  it('reveals everything once finished', async () => {
    await playN(record.tiles.length);
    const s = await buildGameState(store, { record, userId: 't2_a', username: 'a', now: NOW });
    expect(s.finished).toBe(true);
    expect(s.revealed).toEqual(record.tiles);
  });

  it('gives logged-out players the full sequence and no saved state', async () => {
    const s = await buildGameState(store, { record, userId: null, username: null, now: NOW });
    expect(s.loggedIn).toBe(false);
    expect(s.revealed).toEqual(record.tiles);
    expect(s.placements).toEqual([]);
    expect(s.streak).toBe(0);
  });

  it('marks older days as not today and counts players', async () => {
    await recordScore(store, 3, 't2_x', 30);
    const later = new Date('2026-12-05T12:00:00Z');
    const s = await buildGameState(store, { record, userId: 't2_a', username: 'a', now: later });
    expect(s.isToday).toBe(false);
    expect(s.playersToday).toBe(1);
  });
});

describe('buildSplash', () => {
  it('shows no result before playing', async () => {
    const s = await buildSplash(store, { record, userId: 't2_a', now: NOW });
    expect(s.played).toBeNull();
    expect(s.rule).toBe(record.rule);
    expect(s.todayPostId).toBeNull();
  });

  it('shows your result after finishing', async () => {
    await playN(record.tiles.length);
    const s = await buildSplash(store, { record, userId: 't2_a', now: NOW });
    expect(s.played?.medal).toBe(medalFor(s.played?.score ?? 0, record.mayor.score));
  });

  it('points to today’s post, ignoring a pending lock', async () => {
    await store.set(dayPostKey(3), 'pending');
    expect((await buildSplash(store, { record, userId: null, now: NOW })).todayPostId).toBeNull();
    await store.set(dayPostKey(3), 't3_today');
    expect((await buildSplash(store, { record, userId: null, now: NOW })).todayPostId).toBe('t3_today');
  });
});
