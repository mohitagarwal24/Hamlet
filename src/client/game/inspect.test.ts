import { describe, expect, it } from 'vitest';
import { parseBoard } from '../../shared/game/board';
import { BALANCE } from '../../shared/game/balance';
import { TILE_INFO } from '../../shared/game/tiles';
import { inspectInfo } from './inspect';

const cells = parseBoard(['C T . . .', '. . . . .', '. . . . .', '. . . . .', 'R . . . .']);

describe('inspectInfo', () => {
  it('describes an upcoming tile from the queue, without points', () => {
    expect(inspectInfo({ kind: 'tile', tile: 'mill' }, cells, null)).toEqual({
      name: TILE_INFO.mill.name,
      rule: TILE_INFO.mill.rule,
      points: null,
    });
  });

  it('describes a placed tile with its current points', () => {
    expect(inspectInfo({ kind: 'cell', cell: 0 }, cells, null)).toEqual({
      name: TILE_INFO.cottage.name,
      rule: TILE_INFO.cottage.rule,
      points: BALANCE.cottage.perTree,
    });
  });

  it('has nothing to say about empty cells or terrain', () => {
    expect(inspectInfo({ kind: 'cell', cell: 3 }, cells, null)).toBeNull();
    expect(inspectInfo({ kind: 'cell', cell: 20 }, cells, null)).toBeNull();
    expect(inspectInfo(null, cells, null)).toBeNull();
  });
});
