import { describe, expect, it } from 'vitest';
import type { Medal } from '../../shared/game/types';
import { EFFECTS_KEY, MUSIC_KEY, buildNotes, finishNotes, midiToHz, readPref, writePref } from './soundNotes';

const memory = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
  };
};

const broken = {
  getItem: (): string | null => {
    throw new Error('blocked');
  },
  setItem: (): void => {
    throw new Error('blocked');
  },
};

describe('midiToHz', () => {
  it('maps A4 to 440 Hz and an octave up to double', () => {
    expect(midiToHz(69)).toBe(440);
    expect(midiToHz(81)).toBeCloseTo(880);
  });
});

describe('buildNotes', () => {
  it('rises with bigger gains', () => {
    const first = (d: number) => buildNotes(d)[0] ?? 0;
    for (let d = 1; d < 14; d++) expect(first(d + 1)).toBeGreaterThanOrEqual(first(d));
    expect(first(12)).toBeGreaterThan(first(1));
  });

  it('adds a second, higher note only for big gains', () => {
    expect(buildNotes(5)).toHaveLength(1);
    const big = buildNotes(6);
    expect(big).toHaveLength(2);
    expect(big[1] ?? 0).toBeGreaterThan(big[0] ?? 0);
  });

  it('plays one neutral note for no change and a falling pair for a loss', () => {
    expect(buildNotes(0)).toHaveLength(1);
    const loss = buildNotes(-4);
    expect(loss).toHaveLength(2);
    expect(loss[1] ?? 0).toBeLessThan(loss[0] ?? 0);
    expect(loss[0] ?? 0).toBeLessThan(buildNotes(1)[0] ?? 0);
  });
});

describe('finishNotes', () => {
  it('gets longer for a better medal', () => {
    const order: Medal[] = ['none', 'bronze', 'silver', 'gold', 'mayor'];
    for (let i = 1; i < order.length; i++) {
      expect(finishNotes(order[i] ?? 'none').length).toBeGreaterThan(finishNotes(order[i - 1] ?? 'none').length);
    }
  });

  it('treats Free build (no medal) like no medal', () => {
    expect(finishNotes(null)).toEqual(finishNotes('none'));
  });
});

describe('sound preferences', () => {
  it('are on by default and remember off and on, separately for effects and music', () => {
    const s = memory();
    expect(readPref(s, EFFECTS_KEY)).toBe(true);
    expect(readPref(s, MUSIC_KEY)).toBe(true);
    writePref(s, MUSIC_KEY, false);
    expect(s.getItem(MUSIC_KEY)).toBe('off');
    expect(readPref(s, MUSIC_KEY)).toBe(false);
    expect(readPref(s, EFFECTS_KEY)).toBe(true);
    writePref(s, MUSIC_KEY, true);
    expect(readPref(s, MUSIC_KEY)).toBe(true);
  });

  it('stay on, without throwing, when storage is blocked', () => {
    expect(readPref(broken, EFFECTS_KEY)).toBe(true);
    expect(() => writePref(broken, MUSIC_KEY, false)).not.toThrow();
  });
});
