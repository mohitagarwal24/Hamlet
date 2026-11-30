import { describe, expect, it } from 'vitest';
import type { GameStateResponse } from '../../shared/api';
import { applyPlacements } from '../../shared/game/board';
import { generatePuzzle } from '../../shared/game/generate';
import { scoreBoard } from '../../shared/game/score';
import {
  INITIAL_VIEW,
  boardOf,
  currentTile,
  gameReducer,
  localPlace,
  onCellTap,
  upcoming,
} from './gameState';
import type { GameView } from './gameState';

const puzzle = { ...generatePuzzle(2), terrain: [{ cell: 0, kind: 'rock' as const }] };

const stateWith = (over: Partial<GameStateResponse> = {}): GameStateResponse => ({
  day: 2,
  isToday: true,
  loggedIn: true,
  username: 'a',
  terrain: puzzle.terrain,
  rule: puzzle.rule,
  totalTiles: puzzle.tiles.length,
  placements: [],
  revealed: puzzle.tiles.slice(0, 3),
  score: 0,
  finished: false,
  streak: 0,
  playersToday: 0,
  ...over,
});

const viewWith = (server: GameStateResponse, over: Partial<GameView> = {}): GameView => ({
  ...INITIAL_VIEW,
  server,
  ...over,
});

describe('onCellTap', () => {
  it('selects an empty cell, builds on a second tap, and moves to another cell', () => {
    const v = viewWith(stateWith());
    expect(onCellTap(v, 6)).toEqual({ kind: 'select', cell: 6 });
    expect(onCellTap({ ...v, selected: 6 }, 6)).toEqual({ kind: 'build', cell: 6 });
    expect(onCellTap({ ...v, selected: 6 }, 7)).toEqual({ kind: 'select', cell: 7 });
  });

  it('ignores terrain', () => {
    expect(onCellTap(viewWith(stateWith()), 0).kind).toBe('ignore');
  });

  it('inspects a placed tile instead of building on it', () => {
    const v = viewWith(stateWith({ placements: [5], revealed: puzzle.tiles.slice(0, 4) }));
    expect(onCellTap(v, 5)).toEqual({ kind: 'inspect', cell: 5 });
  });

  it('ignores taps while a placement is pending', () => {
    expect(onCellTap(viewWith(stateWith(), { pending: true, selected: 6 }), 6).kind).toBe('ignore');
  });

  it('ignores empty cells once finished', () => {
    const placements = Array.from({ length: 15 }, (_, i) => i + 1);
    const v = viewWith(stateWith({ placements, revealed: puzzle.tiles, finished: true }));
    expect(onCellTap(v, 20).kind).toBe('ignore');
  });
});

describe('board helpers', () => {
  it('maps placements to revealed tiles and keeps terrain', () => {
    const s = stateWith({ placements: [3, 9], revealed: puzzle.tiles.slice(0, 5) });
    const b = boardOf(s);
    expect(b[0]).toBe('rock');
    expect(b[3]).toBe(puzzle.tiles[0]);
    expect(b[9]).toBe(puzzle.tiles[1]);
    expect(b.filter((c) => c === null)).toHaveLength(22);
  });

  it('knows the current and upcoming tiles', () => {
    const s = stateWith({ placements: [3], revealed: puzzle.tiles.slice(0, 4) });
    expect(currentTile(s)).toBe(puzzle.tiles[1]);
    expect(upcoming(s)).toEqual(puzzle.tiles.slice(2, 4));
    expect(currentTile(stateWith({ finished: true }))).toBeNull();
  });
});

describe('gameReducer', () => {
  it('tracks the pending placement and clears the selection when done', () => {
    let v = gameReducer(INITIAL_VIEW, { type: 'loaded', state: stateWith() });
    v = gameReducer(v, { type: 'select', cell: 6 });
    expect(v.selected).toBe(6);
    v = gameReducer(v, { type: 'placeStart' });
    expect(v.pending).toBe(true);
    const next = stateWith({ placements: [6], revealed: puzzle.tiles.slice(0, 4) });
    v = gameReducer(v, { type: 'placeDone', state: next });
    expect(v).toMatchObject({ pending: false, selected: null, lastPlaced: 6, server: next });
  });

  it('adopts the server state when a placement fails', () => {
    let v = gameReducer(viewWith(stateWith(), { selected: 6 }), { type: 'placeStart' });
    const server = stateWith({ placements: [2], revealed: puzzle.tiles.slice(0, 4) });
    v = gameReducer(v, { type: 'placeFailed', state: server, reason: 'stale_turn' });
    expect(v).toMatchObject({ pending: false, selected: null, server });
    expect(v.error).not.toBeNull();
  });

  it('records network errors without losing the board', () => {
    const s = stateWith();
    const v = gameReducer(viewWith(s, { pending: true, selected: 6 }), { type: 'networkError', message: 'offline' });
    expect(v).toMatchObject({ pending: false, selected: 6, server: s, error: 'offline' });
  });
});

describe('localPlace (logged-out play)', () => {
  it('places the current tile and rescores locally', () => {
    const s = stateWith({ loggedIn: false, revealed: puzzle.tiles });
    const next = localPlace(s, 6);
    expect(next.placements).toEqual([6]);
    expect(next.score).toBe(scoreBoard(applyPlacements(puzzle, [6]), puzzle.rule).total);
    expect(next.finished).toBe(false);
  });

  it('finishes after the last tile', () => {
    let s = stateWith({ loggedIn: false, revealed: puzzle.tiles });
    for (let i = 0; i < puzzle.tiles.length; i++) s = localPlace(s, i + 1);
    expect(s.finished).toBe(true);
  });
});
