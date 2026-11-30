import { describe, expect, it } from 'vitest';
import { BALANCE } from './balance';
import { parseBoard } from './board';
import { RULES, RULE_IDS } from './rulesOfDay';
import { placementDelta, previewPlacement, scoreBoard } from './score';
import { generatePuzzle } from './generate';
import { greedyPlay } from './mayor';
import { applyPlacements, emptyCells } from './board';
import { TILE_INFO } from './tiles';
import { TILE_KINDS } from './types';

const B = BALANCE;
const R = BALANCE.rules;
const board = (...rows: string[]) => parseBoard(rows);
const EMPTY_ROWS = ['. . . . .', '. . . . .', '. . . . .'];

describe('base tile rules (no rule of the day)', () => {
  it('cottage: trees add, mills subtract', () => {
    const s = scoreBoard(board('. . . . .', '. . T . .', '. . C T .', '. . M . .', '. . . . .'), null);
    expect(s.perCell[12]).toBe(2 * B.cottage.perTree + B.cottage.perMill);
  });

  it('tree: scores for each tree next to it', () => {
    const s = scoreBoard(board('T T . . .', 'T T . . .', ...EMPTY_ROWS), null);
    for (const cell of [0, 1, 5, 6]) expect(s.perCell[cell]).toBe(2 * B.tree.perTree);
  });

  it('field: scores once when next to any mill, else nothing', () => {
    const s = scoreBoard(board('F . . . .', '. . M . .', '. . F . .', '. . M . .', '. . . . .'), null);
    expect(s.perCell[12]).toBe(B.field.nextToMill);
    expect(s.perCell[0]).toBe(0);
  });

  it('mill: scores for each field next to it', () => {
    const s = scoreBoard(board('. . . . .', '. . F . .', '. . M F .', '. . F . .', '. . . . .'), null);
    expect(s.perCell[12]).toBe(3 * B.mill.perField);
  });

  it('well: scores for each cottage next to it', () => {
    const s = scoreBoard(board('. . . . .', '. . C . .', '. C W . .', '. . . . .', '. . . . .'), null);
    expect(s.perCell[12]).toBe(2 * B.well.perCottage);
  });

  it('market: scores per distinct tile kind next to it, ignoring terrain', () => {
    const s = scoreBoard(board('. . . . .', '. . C . .', '. R K C .', '. . T . .', '. . . . .'), null);
    expect(s.perCell[12]).toBe(2 * B.market.perKind);
  });

  it('diagonals never count', () => {
    const s = scoreBoard(board('. . . . .', '. T . T .', '. . C . .', '. T . T .', '. . . . .'), null);
    expect(s.perCell[12]).toBe(0);
  });

  it('terrain and empty cells score 0', () => {
    const s = scoreBoard(board('R P . . .', ...EMPTY_ROWS, '. . . . .'), null);
    expect(s.perCell.every((v) => v === 0)).toBe(true);
    expect(s.total).toBe(0);
  });

  it('total is the sum of cells plus the bonus', () => {
    const s = scoreBoard(board('C T R C T', 'W C . . .', ...EMPTY_ROWS), 'lantern_night');
    const sum = s.perCell.reduce((a, b) => a + b, 0);
    expect(s.total).toBe(sum + s.bonus);
    expect(s.bonus).toBe(R.lanternRowBonus);
  });
});

describe('rules of the day', () => {
  it('market_day doubles markets', () => {
    const rows = ['K C . . .', 'T . . . .', ...EMPTY_ROWS];
    expect(scoreBoard(board(...rows), 'market_day').perCell[0]).toBe(R.doubleMultiplier * 2 * B.market.perKind);
  });

  it('spring_bloom gives trees a bonus per cottage next to them', () => {
    const s = scoreBoard(board('T C . . .', ...EMPTY_ROWS, '. . . . .'), 'spring_bloom');
    expect(s.perCell[0]).toBe(R.springBloomPerCottage);
    expect(s.perCell[1]).toBe(B.cottage.perTree);
  });

  it('harvest gives fields a bonus even without a mill', () => {
    expect(scoreBoard(board('F . . . .', ...EMPTY_ROWS, '. . . . .'), 'harvest').perCell[0]).toBe(R.harvestBonus);
  });

  it('drought doubles wells', () => {
    const s = scoreBoard(board('W C . . .', ...EMPTY_ROWS, '. . . . .'), 'drought');
    expect(s.perCell[0]).toBe(R.doubleMultiplier * B.well.perCottage);
  });

  it('quiet_hours removes the mill penalty from cottages', () => {
    const rows = ['C M . . .', ...EMPTY_ROWS, '. . . . .'];
    expect(scoreBoard(board(...rows), 'quiet_hours').perCell[0]).toBe(0);
    expect(scoreBoard(board(...rows), null).perCell[0]).toBe(B.cottage.perMill);
  });

  it('fishing_day rewards cottages next to a pond only', () => {
    const s = scoreBoard(board('P C . . .', '. . . . .', 'C . . . .', '. . . . .', '. . . . .'), 'fishing_day');
    expect(s.perCell[1]).toBe(R.fishingBonus);
    expect(s.perCell[10]).toBe(0);
  });

  it('close_knit gives cottages a bonus per cottage next to them', () => {
    const s = scoreBoard(board('C C . . .', ...EMPTY_ROWS, '. . . . .'), 'close_knit');
    expect(s.perCell[0]).toBe(R.closeKnitPerCottage);
    expect(s.perCell[1]).toBe(R.closeKnitPerCottage);
  });

  it('old_forest rewards trees with no cottage next to them', () => {
    const s = scoreBoard(board('T . . . .', '. . . . .', '. . . . .', '. . . . .', 'T C . . .'), 'old_forest');
    expect(s.perCell[0]).toBe(R.oldForestBonus);
    expect(s.perCell[20]).toBe(0);
  });

  it('lantern_night adds a bonus per full row, counting terrain as filled', () => {
    const full = scoreBoard(board('C T R C T', ...EMPTY_ROWS, '. . . . .'), 'lantern_night');
    expect(full.bonus).toBe(R.lanternRowBonus);
    const partial = scoreBoard(board('C T . C T', ...EMPTY_ROWS, '. . . . .'), 'lantern_night');
    expect(partial.bonus).toBe(0);
  });

  it('crossroads doubles only the centre tile', () => {
    const centre = scoreBoard(board('. . . . .', '. . C . .', '. . K T .', '. . . . .', '. . . . .'), 'crossroads');
    expect(centre.perCell[12]).toBe(R.doubleMultiplier * 2 * B.market.perKind);
    const corner = scoreBoard(board('K C . . .', 'T . . . .', ...EMPTY_ROWS), 'crossroads');
    expect(corner.perCell[0]).toBe(2 * B.market.perKind);
  });

  it('woodcutters gives mills a bonus per tree next to them', () => {
    const s = scoreBoard(board('M T . . .', 'F . . . .', ...EMPTY_ROWS), 'woodcutters');
    expect(s.perCell[0]).toBe(B.mill.perField + R.woodcuttersPerTree);
  });

  it('pilgrims rewards markets next to a well', () => {
    const s = scoreBoard(board('K W . . .', ...EMPTY_ROWS, '. . . . .'), 'pilgrims');
    expect(s.perCell[0]).toBe(B.market.perKind + R.pilgrimsBonus);
  });

  it('defines all 12 rules, and only fishing_day needs a pond', () => {
    expect(RULE_IDS).toHaveLength(12);
    for (const id of RULE_IDS) {
      expect(RULES[id].name.length).toBeGreaterThan(0);
      expect(RULES[id].description.length).toBeGreaterThan(0);
      expect(RULES[id].needsPond).toBe(id === 'fishing_day');
    }
  });
});

describe('tile info', () => {
  it('has a name and a one-line rule for every tile', () => {
    for (const kind of TILE_KINDS) {
      expect(TILE_INFO[kind].name.length).toBeGreaterThan(0);
      expect(TILE_INFO[kind].rule).not.toContain('\n');
    }
    expect(TILE_INFO.cottage.rule).toContain(`+${B.cottage.perTree}`);
  });
});

describe('previewPlacement', () => {
  const boards = [
    board('C . . . .', ...EMPTY_ROWS, '. . . . .'),
    board('T T . . .', 'C . F . .', 'W . . . .', '. . . . .', '. . . . .'),
    board('K . P . .', '. C . . .', ...EMPTY_ROWS),
  ];

  it('delta equals the score after minus the score before', () => {
    for (const b of boards) {
      const before = scoreBoard(b, 'market_day').total;
      const p = previewPlacement(b, 1, 'mill', 'market_day');
      const after = b.slice();
      after[1] = 'mill';
      expect(p.total).toBe(scoreBoard(after, 'market_day').total);
      expect(p.delta).toBe(p.total - before);
    }
  });

  it('lists the changes to neighbouring tiles', () => {
    const p = previewPlacement(board('C . . . .', ...EMPTY_ROWS, '. . . . .'), 1, 'mill', null);
    expect(p.cellDeltas).toContainEqual({ cell: 0, delta: B.cottage.perMill });
    expect(p.cellDeltas.every((d) => d.delta !== 0)).toBe(true);
  });

  it('reports the bonus change separately', () => {
    const p = previewPlacement(board('C T R C .', ...EMPTY_ROWS, '. . . . .'), 4, 'tree', 'lantern_night');
    expect(p.bonusDelta).toBe(R.lanternRowBonus);
  });

  it('does not mutate the board', () => {
    const b = board('C . . . .', ...EMPTY_ROWS, '. . . . .');
    const copy = b.slice();
    previewPlacement(b, 1, 'mill', null);
    expect(b).toEqual(copy);
  });
});

describe('placementDelta', () => {
  it('matches the full preview delta for every empty cell on real boards', () => {
    for (const day of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      const p = generatePuzzle(day);
      const placements = greedyPlay(p).placements.slice(0, 8);
      const b = applyPlacements(p, placements);
      const tile = p.tiles[8] ?? 'cottage';
      for (const cell of emptyCells(b)) {
        expect(placementDelta(b, cell, tile, p.rule), `day ${day} cell ${cell}`).toBe(
          previewPlacement(b, cell, tile, p.rule).delta
        );
      }
    }
  });
});
