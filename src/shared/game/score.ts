import { BALANCE } from './balance';
import { CENTER, NEIGHBORS, SIZE } from './grid';
import { isTileKind } from './types';
import type { Board, Cell, RuleId, TileKind } from './types';

export type BoardScore = { total: number; perCell: number[]; bonus: number };
export type Preview = {
  total: number;
  delta: number;
  cellDeltas: { cell: number; delta: number }[];
  bonusDelta: number;
};

const B = BALANCE;
const R = BALANCE.rules;

const cellScore = (b: Board, cell: number, rule: RuleId | null): number => {
  const tile = b[cell] ?? null;
  if (!isTileKind(tile)) return 0;
  const around: Cell[] = (NEIGHBORS[cell] ?? []).map((n) => b[n] ?? null);
  const count = (kind: Cell): number => {
    let n = 0;
    for (const c of around) if (c === kind) n++;
    return n;
  };

  let points = 0;
  switch (tile) {
    case 'cottage':
      points = B.cottage.perTree * count('tree');
      if (rule !== 'quiet_hours') points += B.cottage.perMill * count('mill');
      if (rule === 'close_knit') points += R.closeKnitPerCottage * count('cottage');
      if (rule === 'fishing_day' && count('pond') > 0) points += R.fishingBonus;
      break;
    case 'tree':
      points = B.tree.perTree * count('tree');
      if (rule === 'spring_bloom') points += R.springBloomPerCottage * count('cottage');
      if (rule === 'old_forest' && count('cottage') === 0) points += R.oldForestBonus;
      break;
    case 'field':
      points = count('mill') > 0 ? B.field.nextToMill : 0;
      if (rule === 'harvest') points += R.harvestBonus;
      break;
    case 'mill':
      points = B.mill.perField * count('field');
      if (rule === 'woodcutters') points += R.woodcuttersPerTree * count('tree');
      break;
    case 'well':
      points = B.well.perCottage * count('cottage');
      break;
    case 'market': {
      const kinds = new Set<TileKind>(around.filter(isTileKind));
      points = B.market.perKind * kinds.size;
      if (rule === 'pilgrims' && count('well') > 0) points += R.pilgrimsBonus;
      break;
    }
  }

  const doubled =
    (rule === 'market_day' && tile === 'market') ||
    (rule === 'drought' && tile === 'well') ||
    (rule === 'crossroads' && cell === CENTER);
  return doubled ? points * R.doubleMultiplier : points;
};

const boardBonus = (b: Board, rule: RuleId | null): number => {
  if (rule !== 'lantern_night') return 0;
  let bonus = 0;
  for (let row = 0; row < SIZE; row++) {
    const cells = b.slice(row * SIZE, row * SIZE + SIZE);
    if (cells.every((c) => c !== null)) bonus += R.lanternRowBonus;
  }
  return bonus;
};

/** Scores a board. `rule` null means no rule of the day (used by tests and the simulation). */
export const scoreBoard = (b: Board, rule: RuleId | null): BoardScore => {
  const perCell = b.map((_, cell) => cellScore(b, cell, rule));
  const bonus = boardBonus(b, rule);
  const total = perCell.reduce((sum, v) => sum + v, 0) + bonus;
  return { total, perCell, bonus };
};

export const previewPlacement = (
  b: Board,
  cell: number,
  tile: TileKind,
  rule: RuleId | null
): Preview => {
  const before = scoreBoard(b, rule);
  const next = b.slice();
  next[cell] = tile;
  const after = scoreBoard(next, rule);
  const cellDeltas: { cell: number; delta: number }[] = [];
  after.perCell.forEach((v, i) => {
    const delta = v - (before.perCell[i] ?? 0);
    if (delta !== 0) cellDeltas.push({ cell: i, delta });
  });
  return {
    total: after.total,
    delta: after.total - before.total,
    cellDeltas,
    bonusDelta: after.bonus - before.bonus,
  };
};

/**
 * Fast score change for placing `tile` at `cell`. Only the cell, its neighbours and the
 * board bonus can change, so only those are rescored. Mutates nothing.
 */
export const placementDelta = (
  b: Board,
  cell: number,
  tile: TileKind,
  rule: RuleId | null
): number => {
  const affected = [cell, ...(NEIGHBORS[cell] ?? [])];
  let before = boardBonus(b, rule);
  for (const c of affected) before += cellScore(b, c, rule);
  const next = b.slice();
  next[cell] = tile;
  let after = boardBonus(next, rule);
  for (const c of affected) after += cellScore(next, c, rule);
  return after - before;
};
