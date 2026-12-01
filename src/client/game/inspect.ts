import { scoreBoard } from '../../shared/game/score';
import { TILE_INFO } from '../../shared/game/tiles';
import { isTileKind } from '../../shared/game/types';
import type { Board, RuleId, TileKind } from '../../shared/game/types';

export type InspectTarget = { kind: 'cell'; cell: number } | { kind: 'tile'; tile: TileKind } | null;
export type InspectInfo = { name: string; rule: string; points: number | null };

/** What to show when a player taps a placed tile (with its points now) or a tile in the queue. */
export const inspectInfo = (target: InspectTarget, cells: Board, rule: RuleId | null): InspectInfo | null => {
  if (target === null) return null;
  if (target.kind === 'tile') return { ...TILE_INFO[target.tile], points: null };
  const content = cells[target.cell] ?? null;
  if (!isTileKind(content)) return null;
  return { ...TILE_INFO[content], points: scoreBoard(cells, rule).perCell[target.cell] ?? 0 };
};
