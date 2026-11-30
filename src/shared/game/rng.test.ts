import { describe, expect, it } from 'vitest';
import { mulberry32, seedFor } from './rng';

const take = (next: () => number, n: number): number[] =>
  Array.from({ length: n }, () => next());

describe('rng', () => {
  it('is deterministic for the same seed', () => {
    expect(take(mulberry32(42), 5)).toEqual(take(mulberry32(42), 5));
  });

  it('differs between seeds', () => {
    expect(take(mulberry32(1), 5)).not.toEqual(take(mulberry32(2), 5));
  });

  it('produces values in [0, 1)', () => {
    const next = mulberry32(seedFor(1, 'x'));
    for (const v of take(next, 1000)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('derives different seeds for different days and salts', () => {
    expect(seedFor(3, 'tiles')).not.toBe(seedFor(4, 'tiles'));
    expect(seedFor(3, 'tiles')).not.toBe(seedFor(3, 'terrain'));
    expect(seedFor(3, 'tiles')).toBe(seedFor(3, 'tiles'));
  });
});
