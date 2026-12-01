import { TILE_INFO } from '../../shared/game/tiles';
import type { TileKind } from '../../shared/game/types';
import { TileArt } from './TileArt';

type TileTrayProps = {
  current: TileKind;
  next: TileKind[];
  left: number;
  onInspect: (kind: TileKind) => void;
};

export const TileTray = ({ current, next, left, onInspect }: TileTrayProps) => (
  <div className="card flex items-center gap-3 px-3 py-2.5" data-coach="tray">
    <button
      type="button"
      key={`${current}-${left}`}
      className="anim-pop h-[64px] w-[64px] shrink-0 rounded-[14px] p-0"
      aria-label={`Current tile: ${TILE_INFO[current].name}`}
      onClick={() => onInspect(current)}
    >
      <TileArt kind={current} />
    </button>
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
          Now
        </span>
        <span className="font-display text-lg font-bold leading-tight">{TILE_INFO[current].name}</span>
      </div>
      <p className="text-[13px] leading-snug" style={{ color: 'var(--ink-soft)' }}>
        {TILE_INFO[current].rule}
      </p>
    </div>
    <div className="flex shrink-0 flex-col items-center gap-1">
      <span className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--ink-soft)' }}>
        Next
      </span>
      <div className="flex gap-1">
        {next.map((kind, i) => (
          <button
            key={i}
            type="button"
            className="h-[44px] w-[44px] rounded-[10px] p-0 opacity-85"
            aria-label={`Upcoming: ${TILE_INFO[kind].name}`}
            onClick={() => onInspect(kind)}
          >
            <TileArt kind={kind} />
          </button>
        ))}
        {next.length === 0 && <span className="text-xs" style={{ color: 'var(--ink-soft)' }}>last!</span>}
      </div>
      <span className="text-[11px] font-bold" style={{ color: 'var(--ink-soft)' }}>
        {left} left
      </span>
    </div>
  </div>
);
