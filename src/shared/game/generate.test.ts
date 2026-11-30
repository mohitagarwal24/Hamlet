import { describe, expect, it } from 'vitest';
import { BALANCE } from './balance';
import { generatePuzzle } from './generate';
import { CELL_COUNT, neighbors } from './grid';
import { RULE_IDS } from './rulesOfDay';
import { TILE_KINDS } from './types';

const DAYS = Array.from({ length: 365 }, (_, i) => i + 1);

const nonTerrainConnected = (terrainCells: number[]): boolean => {
  const blocked = new Set(terrainCells);
  const open = Array.from({ length: CELL_COUNT }, (_, i) => i).filter((i) => !blocked.has(i));
  const start = open[0];
  if (start === undefined) return false;
  const seen = new Set<number>([start]);
  const queue = [start];
  while (queue.length > 0) {
    const cell = queue.shift();
    if (cell === undefined) break;
    for (const n of neighbors(cell)) {
      if (!blocked.has(n) && !seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }
  return seen.size === open.length;
};

describe('generatePuzzle', () => {
  it('is deterministic', () => {
    expect(generatePuzzle(7)).toEqual(generatePuzzle(7));
  });

  it('produces a well-formed puzzle every day of the year', () => {
    for (const day of DAYS) {
      const p = generatePuzzle(day);
      expect(p.day).toBe(day);
      expect(p.tiles).toHaveLength(BALANCE.tilesPerDay);
      for (const kind of TILE_KINDS) {
        const n = p.tiles.filter((t) => t === kind).length;
        const [min, max] = BALANCE.tileCounts[kind];
        expect(n, `day ${day} ${kind}`).toBeGreaterThanOrEqual(min);
        expect(n, `day ${day} ${kind}`).toBeLessThanOrEqual(max);
      }
      const cells = p.terrain.map((t) => t.cell);
      expect(cells.length).toBeGreaterThanOrEqual(BALANCE.terrainCount[0]);
      expect(cells.length).toBeLessThanOrEqual(BALANCE.terrainCount[1]);
      expect(new Set(cells).size).toBe(cells.length);
      for (const c of cells) expect(c >= 0 && c < CELL_COUNT).toBe(true);
      expect(nonTerrainConnected(cells), `day ${day}`).toBe(true);
    }
  });

  it('always has a pond on Fishing Day', () => {
    for (const day of DAYS) {
      const p = generatePuzzle(day);
      if (p.rule === 'fishing_day') {
        expect(p.terrain.some((t) => t.kind === 'pond'), `day ${day}`).toBe(true);
      }
    }
  });

  it('never repeats the rule on consecutive days', () => {
    for (const day of DAYS.slice(1)) {
      expect(generatePuzzle(day).rule, `day ${day}`).not.toBe(generatePuzzle(day - 1).rule);
    }
  });

  it('uses every rule within the first 12 days', () => {
    const rules = new Set(DAYS.slice(0, 12).map((d) => generatePuzzle(d).rule));
    expect(rules.size).toBe(RULE_IDS.length);
  });

  it('varies the tile sequence from day to day', () => {
    const sequences = new Set(DAYS.map((d) => generatePuzzle(d).tiles.join(',')));
    expect(sequences.size).toBeGreaterThanOrEqual(360);
  });
});
