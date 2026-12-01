import { beforeEach, describe, expect, it } from 'vitest';
import { applyPlacements, emptyCells, initialBoard } from '../../shared/game/board';
import { scoreBoard } from '../../shared/game/score';
import type { PuzzleRecord } from '../../shared/game/types';
import { getPuzzleRecord } from './days';
import { createMemoryStore } from './memoryStore';
import { getRun, placeTile } from './runs';
import type { Store } from './store';

let store: Store;
let record: PuzzleRecord;
let cells: number[];
const user = { userId: 't2_alice', username: 'alice' };
const NOW = new Date('2026-12-01T10:00:00Z'); // day 2

const place = (cell: number, turn: number) =>
  placeTile(store, { record, ...user, cell, turn, now: NOW });

beforeEach(async () => {
  store = createMemoryStore();
  // Day 2 has terrain, so the terrain case below is meaningful.
  record = await getPuzzleRecord(store, 2);
  cells = emptyCells(initialBoard(record));
});

describe('placeTile', () => {
  it('creates the run on the first placement', async () => {
    const r = await place(cells[0] ?? 0, 0);
    expect(r.ok).toBe(true);
    const run = await getRun(store, record.day, user.userId);
    expect(run?.placements).toEqual([cells[0]]);
    expect(run?.finished).toBe(false);
    expect(run?.username).toBe('alice');
    expect(run?.startedDay).toBe(2);
  });

  it('keeps the day the run was started', async () => {
    await place(cells[0] ?? 0, 0);
    await placeTile(store, { record, ...user, cell: cells[1] ?? 1, turn: 1, now: new Date('2026-12-02T10:00:00Z') });
    expect((await getRun(store, record.day, user.userId))?.startedDay).toBe(2);
  });

  it('rejects terrain, occupied and out-of-range cells without changing the run', async () => {
    await place(cells[0] ?? 0, 0);
    const terrainCell = record.terrain[0]?.cell;
    const bad = [cells[0] ?? 0, 25, -1, ...(terrainCell === undefined ? [] : [terrainCell])];
    for (const cell of bad) {
      const r = await place(cell, 1);
      expect(r).toMatchObject({ ok: false, reason: 'not_buildable' });
    }
    expect((await getRun(store, record.day, user.userId))?.placements).toEqual([cells[0]]);
  });

  it('rejects a stale turn', async () => {
    await place(cells[0] ?? 0, 0);
    expect(await place(cells[1] ?? 1, 3)).toMatchObject({ ok: false, reason: 'stale_turn' });
    expect(await place(cells[1] ?? 1, 0)).toMatchObject({ ok: false, reason: 'stale_turn' });
  });

  it('treats a retry of the last placement as success without placing twice', async () => {
    await place(cells[0] ?? 0, 0);
    expect(await place(cells[0] ?? 0, 0)).toMatchObject({ ok: true, justFinished: false });
    expect((await getRun(store, record.day, user.userId))?.placements).toHaveLength(1);
  });

  it('finishes on the last tile with the authoritative score', async () => {
    const placements = cells.slice(0, record.tiles.length);
    let last;
    for (const [turn, cell] of placements.entries()) last = await place(cell, turn);
    expect(last).toMatchObject({ ok: true, justFinished: true });
    const run = await getRun(store, record.day, user.userId);
    expect(run?.finished).toBe(true);
    expect(run?.score).toBe(scoreBoard(applyPlacements(record, placements), record.rule).total);
  });

  it('refuses new placements after the run is finished, but accepts a retry of the final one', async () => {
    const placements = cells.slice(0, record.tiles.length);
    for (const [turn, cell] of placements.entries()) await place(cell, turn);
    const lastTurn = placements.length - 1;
    expect(await place(placements[lastTurn] ?? 0, lastTurn)).toMatchObject({ ok: true, justFinished: false });
    expect(await place(cells[20] ?? 0, placements.length)).toMatchObject({ ok: false, reason: 'finished' });
  });

  it('keeps the current score on unfinished runs', async () => {
    const r = await place(cells[0] ?? 0, 0);
    if (!r.ok) throw new Error('expected ok');
    expect(r.run.score).toBe(scoreBoard(applyPlacements(record, [cells[0] ?? 0]), record.rule).total);
  });
});

describe('claimRun', () => {
  it('saves a complete, valid logged-out town as a finished run', async () => {
    const { claimRun } = await import('./runs');
    const placements = cells.slice(0, record.tiles.length);
    const r = await claimRun(store, { record, ...user, placements, now: NOW });
    expect(r.ok).toBe(true);
    const run = await getRun(store, record.day, user.userId);
    expect(run?.finished).toBe(true);
    expect(run?.score).toBe(scoreBoard(applyPlacements(record, placements), record.rule).total);
    expect(run?.unranked).toBe(true);
    expect(run?.startedDay).toBe(2);
  });

  it('refuses when a run already exists', async () => {
    const { claimRun } = await import('./runs');
    await place(cells[0] ?? 0, 0);
    const r = await claimRun(store, { record, ...user, placements: cells.slice(0, record.tiles.length), now: NOW });
    expect(r.ok).toBe(false);
    expect((await getRun(store, record.day, user.userId))?.placements).toHaveLength(1);
  });

  it('refuses partial or illegal towns', async () => {
    const { claimRun } = await import('./runs');
    expect((await claimRun(store, { record, ...user, placements: cells.slice(0, 3), now: NOW })).ok).toBe(false);
    const illegal = [cells[0] ?? 0, cells[0] ?? 0, ...cells.slice(2, record.tiles.length)];
    expect((await claimRun(store, { record, ...user, placements: illegal, now: NOW })).ok).toBe(false);
    expect(await getRun(store, record.day, user.userId)).toBeNull();
  });
});
