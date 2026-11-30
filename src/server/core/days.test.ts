import { describe, expect, it } from 'vitest';
import { generatePuzzle } from '../../shared/game/generate';
import { dayNumberFor, getPuzzleRecord, nextDayStartsAt, resolveDayForPost } from './days';
import { postDayKey, puzzleKey } from './keys';
import { createMemoryStore } from './memoryStore';

describe('day numbers', () => {
  it('counts days from the 2026-11-30 UTC launch', () => {
    expect(dayNumberFor(new Date('2026-11-30T00:00:00Z'))).toBe(1);
    expect(dayNumberFor(new Date('2026-11-30T23:59:59Z'))).toBe(1);
    expect(dayNumberFor(new Date('2026-12-01T00:00:00Z'))).toBe(2);
    expect(dayNumberFor(new Date('2026-12-08T12:00:00Z'))).toBe(9);
  });

  it('never goes below day 1', () => {
    expect(dayNumberFor(new Date('2026-11-01T00:00:00Z'))).toBe(1);
  });

  it('finds the next UTC midnight', () => {
    expect(nextDayStartsAt(new Date('2026-12-03T15:00:00Z')).toISOString()).toBe(
      '2026-12-04T00:00:00.000Z'
    );
    expect(nextDayStartsAt(new Date('2026-12-03T00:00:00Z')).toISOString()).toBe(
      '2026-12-04T00:00:00.000Z'
    );
  });
});

describe('getPuzzleRecord', () => {
  it('generates the day’s puzzle with a Mayor score and stores it', async () => {
    const store = createMemoryStore();
    const record = await getPuzzleRecord(store, 3);
    const { mayor, ...puzzle } = record;
    expect(puzzle).toEqual(generatePuzzle(3));
    expect(mayor.placements).toHaveLength(puzzle.tiles.length);
    expect(await store.get(puzzleKey(3))).toBeDefined();
  });

  it('reads the cached record instead of regenerating', async () => {
    const store = createMemoryStore();
    const planted = { ...generatePuzzle(4), mayor: { score: 999, placements: [] } };
    await store.set(puzzleKey(4), JSON.stringify(planted));
    expect((await getPuzzleRecord(store, 4)).mayor.score).toBe(999);
  });
});

describe('resolveDayForPost', () => {
  it('maps an unknown post to today and remembers it', async () => {
    const store = createMemoryStore();
    const day = await resolveDayForPost(store, 't3_abc', new Date('2026-12-02T10:00:00Z'));
    expect(day).toBe(3);
    expect(await store.get(postDayKey('t3_abc'))).toBe('3');
    expect(await resolveDayForPost(store, 't3_abc', new Date('2026-12-05T10:00:00Z'))).toBe(3);
  });

  it('returns the stored day for a known post', async () => {
    const store = createMemoryStore();
    await store.set(postDayKey('t3_old'), '2');
    expect(await resolveDayForPost(store, 't3_old', new Date('2026-12-07T10:00:00Z'))).toBe(2);
  });
});

describe('memory store', () => {
  it('honours nx and sorted-set ranges', async () => {
    const store = createMemoryStore();
    await store.set('k', 'a');
    expect(await store.set('k', 'b', { nx: true })).toBe('');
    expect(await store.get('k')).toBe('a');
    await store.zAdd('z', { member: 'x', score: 5 }, { member: 'y', score: 1 }, { member: 'w', score: 9 });
    expect((await store.zRange('z', 0, -1, { by: 'rank' })).map((m) => m.member)).toEqual(['y', 'x', 'w']);
    expect((await store.zRange('z', 0, 1, { by: 'rank', reverse: true })).map((m) => m.member)).toEqual(['w', 'x']);
    expect(await store.zCard('z')).toBe(3);
    expect(await store.zScore('z', 'x')).toBe(5);
    await store.zAdd('z', { member: 'x', score: 7 });
    expect(await store.zScore('z', 'x')).toBe(7);
    await store.hSet('h', { a: '1' });
    await store.hSet('h', { b: '2' });
    expect(await store.hGetAll('h')).toEqual({ a: '1', b: '2' });
    expect(await store.exists('h', 'nope')).toBe(1);
  });
});
