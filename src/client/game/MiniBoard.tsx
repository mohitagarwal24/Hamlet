import { CELL_COUNT } from '../../shared/game/grid';
import { isTileKind } from '../../shared/game/types';
import type { Board, Puzzle, TileKind } from '../../shared/game/types';
import { TileArt } from './TileArt';

type MiniBoardProps = {
  terrain: Puzzle['terrain'];
  placements?: number[];
  tiles?: TileKind[];
  size: number;
  label?: string;
};

export const MiniBoard = ({ terrain, placements = [], tiles = [], size, label = 'Hamlet plot' }: MiniBoardProps) => {
  const cells: Board = Array.from({ length: CELL_COUNT }, () => null);
  for (const t of terrain) cells[t.cell] = t.kind;
  placements.forEach((cell, i) => {
    cells[cell] = tiles[i] ?? null;
  });
  const gap = Math.max(1, Math.round(size / 60));
  return (
    <div
      role="img"
      aria-label={label}
      className="grid shrink-0 grid-cols-5 grid-rows-5"
      style={{
        width: size,
        height: size,
        gap,
        padding: gap * 2,
        borderRadius: size / 9,
        background: 'var(--board)',
        boxShadow: 'inset 0 -3px 0 var(--board-edge)',
      }}
    >
      {cells.map((c, i) => (
        <div key={i} className="overflow-hidden" style={{ borderRadius: size / 28, background: c === null ? 'var(--plot)' : 'transparent' }}>
          {c !== null && <TileArt kind={c} flat={!isTileKind(c)} />}
        </div>
      ))}
    </div>
  );
};
