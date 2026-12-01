import { describe, expect, it } from 'vitest';
import { createMemoryStore } from './memoryStore';
import { ZERO_STATS, applyStreak, displayStreak, getStats, saveStats } from './stats';
import type { Stats } from './stats';

const at = (over: Partial<Stats>): Stats => ({ ...ZERO_STATS, ...over });

describe('applyStreak', () => {
  it('starts a streak on the first play', () => {
    expect(applyStreak(ZERO_STATS, 5, 5, 'silver', 5)).toEqual({
      streak: 1, bestStreak: 1, lastDay: 5, played: 1, golds: 0,
    });
  });

  it('extends the streak on consecutive days', () => {
    expect(applyStreak(at({ streak: 3, bestStreak: 3, lastDay: 5, played: 3 }), 6, 6, 'bronze', 6).streak).toBe(4);
  });

  it('resets after a gap but keeps the best streak', () => {
    const s = applyStreak(at({ streak: 4, bestStreak: 4, lastDay: 3, played: 4 }), 6, 6, 'bronze', 6);
    expect(s.streak).toBe(1);
    expect(s.bestStreak).toBe(4);
  });

  it('still counts a run finished just after midnight', () => {
    const s = applyStreak(at({ streak: 2, bestStreak: 2, lastDay: 5, played: 2 }), 6, 7, 'silver', 6);
    expect(s.streak).toBe(3);
    expect(s.lastDay).toBe(6);
  });

  it('does not count yesterday’s post when it was started today', () => {
    const before = at({ streak: 2, bestStreak: 2, lastDay: 5, played: 2 });
    expect(applyStreak(before, 6, 7, 'silver', 7)).toEqual(before);
  });

  it('ignores older posts', () => {
    const before = at({ streak: 2, bestStreak: 2, lastDay: 5, played: 2 });
    expect(applyStreak(before, 4, 9, 'gold', 9)).toEqual(before);
  });

  it('ignores a second run for the same day', () => {
    const before = at({ streak: 2, bestStreak: 2, lastDay: 6, played: 2 });
    expect(applyStreak(before, 6, 6, 'gold', 6)).toEqual(before);
  });

  it('counts gold and Mayor medals', () => {
    expect(applyStreak(ZERO_STATS, 1, 1, 'gold', 1).golds).toBe(1);
    expect(applyStreak(ZERO_STATS, 1, 1, 'mayor', 1).golds).toBe(1);
    expect(applyStreak(ZERO_STATS, 1, 1, 'silver', 1).golds).toBe(0);
  });
});

describe('displayStreak', () => {
  it('shows the streak while it is alive and 0 once broken', () => {
    expect(displayStreak(at({ streak: 4, lastDay: 6 }), 6)).toBe(4);
    expect(displayStreak(at({ streak: 4, lastDay: 6 }), 7)).toBe(4);
    expect(displayStreak(at({ streak: 4, lastDay: 6 }), 8)).toBe(0);
  });
});

describe('stats storage', () => {
  it('round-trips and defaults to zero', async () => {
    const store = createMemoryStore();
    expect(await getStats(store, 't2_new')).toEqual(ZERO_STATS);
    const s = at({ streak: 3, bestStreak: 5, lastDay: 9, played: 12, golds: 2 });
    await saveStats(store, 't2_a', s);
    expect(await getStats(store, 't2_a')).toEqual(s);
  });
});
