import type { GameStateResponse, PlaceFailure } from '../../shared/api';
import { isBuildable } from '../../shared/game/board';
import { CELL_COUNT } from '../../shared/game/grid';
import { scoreBoard } from '../../shared/game/score';
import { isTileKind } from '../../shared/game/types';
import type { Board, TileKind } from '../../shared/game/types';

export type GameView = {
  server: GameStateResponse | null;
  selected: number | null;
  pending: boolean;
  lastPlaced: number | null;
  error: string | null;
};

export type GameAction =
  | { type: 'loaded'; state: GameStateResponse }
  | { type: 'select'; cell: number }
  | { type: 'deselect' }
  | { type: 'placeStart' }
  | { type: 'placeDone'; state: GameStateResponse }
  | { type: 'placeFailed'; state: GameStateResponse; reason: PlaceFailure }
  | { type: 'networkError'; message: string };

export type TapResult = { kind: 'select' | 'build' | 'inspect' | 'ignore'; cell: number };

export const INITIAL_VIEW: GameView = {
  server: null,
  selected: null,
  pending: false,
  lastPlaced: null,
  error: null,
};

const FAILURE_COPY: Record<PlaceFailure, string> = {
  not_buildable: 'That square is taken.',
  stale_turn: 'Your town was updated from another tab.',
  finished: 'This town is already finished.',
};

export const boardOf = (s: GameStateResponse): Board => {
  const board: Board = Array.from({ length: CELL_COUNT }, () => null);
  for (const t of s.terrain) board[t.cell] = t.kind;
  s.placements.forEach((cell, i) => {
    board[cell] = s.revealed[i] ?? null;
  });
  return board;
};

export const currentTile = (s: GameStateResponse): TileKind | null =>
  s.finished ? null : (s.revealed[s.placements.length] ?? null);

export const upcoming = (s: GameStateResponse): TileKind[] =>
  s.finished ? [] : s.revealed.slice(s.placements.length + 1, s.placements.length + 3);

export const onCellTap = (v: GameView, cell: number): TapResult => {
  const s = v.server;
  if (!s || v.pending) return { kind: 'ignore', cell };
  const board = boardOf(s);
  if (isTileKind(board[cell] ?? null)) return { kind: 'inspect', cell };
  if (s.finished || currentTile(s) === null || !isBuildable(board, cell)) return { kind: 'ignore', cell };
  return { kind: v.selected === cell ? 'build' : 'select', cell };
};

export const gameReducer = (v: GameView, a: GameAction): GameView => {
  switch (a.type) {
    case 'loaded':
      return { ...v, server: a.state, pending: false, error: null };
    case 'select':
      return { ...v, selected: a.cell, error: null };
    case 'deselect':
      return { ...v, selected: null };
    case 'placeStart':
      return { ...v, pending: true, error: null };
    case 'placeDone':
      return { ...v, server: a.state, pending: false, lastPlaced: v.selected, selected: null };
    case 'placeFailed':
      return { ...v, server: a.state, pending: false, selected: null, error: FAILURE_COPY[a.reason] };
    case 'networkError':
      return { ...v, pending: false, error: a.message };
  }
};

/** Logged-out play happens entirely on the client: nothing is saved. */
export const localPlace = (s: GameStateResponse, cell: number): GameStateResponse => {
  const tile = currentTile(s);
  const board = boardOf(s);
  if (tile === null || !isBuildable(board, cell)) return s;
  board[cell] = tile;
  const placements = [...s.placements, cell];
  return {
    ...s,
    placements,
    score: scoreBoard(board, s.rule).total,
    finished: placements.length === s.totalTiles,
  };
};
