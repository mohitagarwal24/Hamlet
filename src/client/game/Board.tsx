import type { Preview } from '../../shared/game/score';
import { TILE_INFO } from '../../shared/game/tiles';
import { SIZE } from '../../shared/game/grid';
import { isTileKind } from '../../shared/game/types';
import type { Board as BoardCells, TileKind } from '../../shared/game/types';
import { signed } from '../../shared/game/balance';
import { TileArt } from './TileArt';

type BoardProps = {
  cells: BoardCells;
  selected: number | null;
  ghost: TileKind | null;
  preview: Preview | null;
  lastPlaced: number | null;
  highlight?: number | null;
  onTap: (cell: number) => void;
};

const label = (cell: number, content: BoardCells[number]): string => {
  const where = `Row ${Math.floor(cell / SIZE) + 1}, column ${(cell % SIZE) + 1}`;
  if (content === null) return `${where}: empty`;
  if (isTileKind(content)) return `${where}: ${TILE_INFO[content].name}`;
  return `${where}: ${content === 'rock' ? 'Rocks' : 'Pond'}`;
};

export const Board = ({ cells, selected, ghost, preview, lastPlaced, highlight = null, onTap }: BoardProps) => {
  const deltas = new Map((preview?.cellDeltas ?? []).map((d) => [d.cell, d.delta]));
  return (
    <div
      className="grid gap-[5px] rounded-[22px] p-[7px]"
      style={{
        gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`,
        background: 'var(--board)',
        boxShadow: 'inset 0 -6px 0 var(--board-edge), var(--shadow)',
        width: 'var(--board-size)',
      }}
      role="grid"
      aria-label="Your hamlet"
    >
      {cells.map((content, cell) => {
        const isSelected = selected === cell && ghost !== null;
        const delta = deltas.get(cell);
        return (
          <button
            key={cell}
            type="button"
            role="gridcell"
            aria-label={label(cell, content)}
            aria-pressed={isSelected}
            onClick={() => onTap(cell)}
            className={`relative aspect-square rounded-[12px] p-0 ${isSelected ? 'anim-pulse' : ''}`}
            style={{
              background: content === null ? 'var(--plot)' : 'transparent',
              boxShadow:
                content === null
                  ? 'inset 0 3px 0 rgba(0,0,0,0.08), inset 0 -2px 0 var(--plot-hi)'
                  : undefined,
              outline: highlight === cell ? '3px solid var(--gold)' : undefined,
              outlineOffset: highlight === cell ? '1px' : undefined,
            }}
          >
            {content !== null && (
              <span className={`absolute inset-0 ${lastPlaced === cell ? 'anim-drop' : ''}`}>
                <TileArt kind={content} flat={!isTileKind(content)} />
              </span>
            )}
            {isSelected && ghost !== null && (
              <span className="absolute inset-0">
                <TileArt kind={ghost} ghost />
              </span>
            )}
            {delta !== undefined && (
              <span
                className="anim-float pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2 rounded-full px-1.5 text-[13px] font-extrabold leading-5 "
                style={{ background: delta > 0 ? 'var(--pos)' : 'var(--neg)', color: 'var(--chip-ink)' }}
              >
                {signed(delta)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
