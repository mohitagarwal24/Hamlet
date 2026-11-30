import { CELL_COUNT, SIZE } from './grid';
import type { Board, Cell, Puzzle } from './types';

const SYMBOLS: Record<string, Cell> = {
  C: 'cottage',
  T: 'tree',
  F: 'field',
  M: 'mill',
  W: 'well',
  K: 'market',
  R: 'rock',
  P: 'pond',
  '.': null,
};

export const initialBoard = (p: Puzzle): Board => {
  const board: Board = Array.from({ length: CELL_COUNT }, () => null);
  for (const t of p.terrain) board[t.cell] = t.kind;
  return board;
};

export const isBuildable = (b: Board, cell: number): boolean =>
  Number.isInteger(cell) && cell >= 0 && cell < CELL_COUNT && b[cell] === null;

export const emptyCells = (b: Board): number[] => {
  const cells: number[] = [];
  for (let i = 0; i < CELL_COUNT; i++) if (b[i] === null) cells.push(i);
  return cells;
};

export const applyPlacements = (p: Puzzle, placements: number[]): Board => {
  const board = initialBoard(p);
  placements.forEach((cell, turn) => {
    const tile = p.tiles[turn];
    if (tile === undefined || !isBuildable(board, cell)) {
      throw new Error(`invalid placement at turn ${turn}`);
    }
    board[cell] = tile;
  });
  return board;
};

/** Parses 5 rows of 5 space-separated symbols (C T F M W K R P .). */
export const parseBoard = (rows: string[]): Board => {
  if (rows.length !== SIZE) throw new Error(`expected ${SIZE} rows`);
  const board: Board = [];
  for (const row of rows) {
    const symbols = row.trim().split(/\s+/);
    if (symbols.length !== SIZE) throw new Error(`bad row: ${row}`);
    for (const s of symbols) {
      if (!(s in SYMBOLS)) throw new Error(`unknown symbol: ${s}`);
      board.push(SYMBOLS[s] ?? null);
    }
  }
  return board;
};
