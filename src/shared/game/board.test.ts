import { describe, expect, it } from 'vitest';
import {
  applyPlacements,
  emptyCells,
  initialBoard,
  isBuildable,
  parseBoard,
} from './board';
import type { Puzzle } from './types';

const puzzle: Puzzle = {
  day: 1,
  terrain: [{ cell: 0, kind: 'rock' }],
  tiles: ['cottage', 'tree'],
  rule: 'market_day',
};

describe('parseBoard', () => {
  it('reads every symbol', () => {
    const b = parseBoard([
      'C T F M W',
      'K R P . .',
      '. . . . .',
      '. . . . .',
      '. . . . .',
    ]);
    expect(b.slice(0, 8)).toEqual([
      'cottage', 'tree', 'field', 'mill', 'well', 'market', 'rock', 'pond',
    ]);
    expect(b[8]).toBeNull();
    expect(b).toHaveLength(25);
  });

  it('rejects malformed input', () => {
    expect(() => parseBoard(['C T'])).toThrow();
    expect(() => parseBoard(['X . . . .', '. . . . .', '. . . . .', '. . . . .', '. . . . .'])).toThrow();
  });
});

describe('board operations', () => {
  it('places terrain on the initial board', () => {
    const b = initialBoard(puzzle);
    expect(b[0]).toBe('rock');
    expect(b.filter((c) => c === null)).toHaveLength(24);
  });

  it('applies placements in tile order', () => {
    expect(applyPlacements(puzzle, [1, 2])).toEqual(
      parseBoard(['R C T . .', '. . . . .', '. . . . .', '. . . . .', '. . . . .'])
    );
  });

  it('rejects terrain, occupied, out-of-range cells and too many placements', () => {
    expect(() => applyPlacements(puzzle, [0])).toThrow('invalid placement at turn 0');
    expect(() => applyPlacements(puzzle, [1, 1])).toThrow('invalid placement at turn 1');
    expect(() => applyPlacements(puzzle, [25])).toThrow('invalid placement at turn 0');
    expect(() => applyPlacements(puzzle, [-1])).toThrow('invalid placement at turn 0');
    expect(() => applyPlacements(puzzle, [1.5])).toThrow('invalid placement at turn 0');
    expect(() => applyPlacements(puzzle, [1, 2, 3])).toThrow('invalid placement at turn 2');
  });

  it('reports buildable and empty cells', () => {
    const b = initialBoard(puzzle);
    expect(isBuildable(b, 0)).toBe(false);
    expect(isBuildable(b, 1)).toBe(true);
    expect(isBuildable(b, 25)).toBe(false);
    expect(emptyCells(b)).toHaveLength(24);
    expect(emptyCells(b)[0]).toBe(1);
  });
});
