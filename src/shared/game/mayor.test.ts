import { describe, expect, it } from 'vitest';
import { BALANCE } from './balance';
import { applyPlacements } from './board';
import { generatePuzzle } from './generate';
import { greedyPlay, solveMayor } from './mayor';
import { scoreBoard } from './score';

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

describe('solveMayor', () => {
  it('returns legal placements whose score matches', () => {
    for (const day of range(1, 10)) {
      const p = generatePuzzle(day);
      const r = solveMayor(p, 60);
      expect(r.placements).toHaveLength(BALANCE.tilesPerDay);
      expect(scoreBoard(applyPlacements(p, r.placements), p.rule).total).toBe(r.score);
    }
  });

  it('beats or ties the greedy bot', () => {
    for (const day of range(1, 30)) {
      const p = generatePuzzle(day);
      expect(solveMayor(p, 60).score, `day ${day}`).toBeGreaterThanOrEqual(greedyPlay(p).score);
    }
  });

  it('is deterministic', () => {
    const p = generatePuzzle(3);
    expect(solveMayor(p, 60)).toEqual(solveMayor(p, 60));
  });

  it('runs fast enough with the default beam width', () => {
    const start = performance.now();
    for (const day of range(1, 5)) solveMayor(generatePuzzle(day));
    expect(performance.now() - start).toBeLessThan(3000);
  });
});

describe('greedyPlay', () => {
  it('places every tile legally', () => {
    const p = generatePuzzle(11);
    const r = greedyPlay(p);
    expect(r.placements).toHaveLength(BALANCE.tilesPerDay);
    expect(scoreBoard(applyPlacements(p, r.placements), p.rule).total).toBe(r.score);
  });
});
