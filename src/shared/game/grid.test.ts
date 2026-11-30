import { describe, expect, it } from 'vitest';
import { CELL_COUNT, CENTER, SIZE, colOf, neighbors, rowOf } from './grid';

describe('grid', () => {
  it('has a 5x5 board with a centre cell', () => {
    expect(SIZE).toBe(5);
    expect(CELL_COUNT).toBe(25);
    expect(CENTER).toBe(12);
  });

  it('lists orthogonal neighbours in up, right, down, left order', () => {
    expect(neighbors(0)).toEqual([1, 5]);
    expect(neighbors(12)).toEqual([7, 13, 17, 11]);
    expect(neighbors(24)).toEqual([19, 23]);
  });

  it('never wraps around to the next row', () => {
    expect(neighbors(4)).toEqual([9, 3]);
    expect(neighbors(5)).toEqual([0, 6, 10]);
  });

  it('maps cells to rows and columns', () => {
    expect(rowOf(13)).toBe(2);
    expect(colOf(13)).toBe(3);
  });
});
