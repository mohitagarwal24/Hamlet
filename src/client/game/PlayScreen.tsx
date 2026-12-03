import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { GameStateResponse } from '../../shared/api';
import { previewPlacement } from '../../shared/game/score';
import { TILE_INFO } from '../../shared/game/tiles';
import type { TileKind } from '../../shared/game/types';
import { inspectInfo } from './inspect';
import { Board } from './Board';
import { CoachMarks } from './CoachMarks';
import { boardOf, currentTile, upcoming } from './gameState';
import type { GameView } from './gameState';
import { RuleChip } from './RuleChip';
import { HowToPlayButton } from './HowToPlay';
import { ScorePill } from './ScorePill';
import { TileTray } from './TileTray';

type PlayScreenProps = {
  s: GameStateResponse;
  view: GameView;
  subtitle: string;
  inspect: number | null;
  onInspect: (cell: number | null) => void;
  onTap: (cell: number) => void;
  onBuild: () => void;
  coach: boolean;
  finishedPanel: ReactNode;
};

export const PlayScreen = ({ s, view, subtitle, inspect, onInspect, onTap, onBuild, coach, finishedPanel }: PlayScreenProps) => {
  const cells = useMemo(() => boardOf(s), [s]);
  const tile = currentTile(s);
  const preview = useMemo(
    () => (tile && view.selected !== null ? previewPlacement(cells, view.selected, tile, s.rule) : null),
    [tile, view.selected, cells, s.rule]
  );
  const [queueTile, setQueueTile] = useState<TileKind | null>(null);
  const info = inspectInfo(
    inspect !== null ? { kind: 'cell', cell: inspect } : queueTile !== null ? { kind: 'tile', tile: queueTile } : null,
    cells,
    s.rule
  );
  const clearInspect = () => {
    setQueueTile(null);
    onInspect(null);
  };

  return (
    <main
      className={`game-layout ${s.finished ? 'is-finished' : ''} mx-auto flex h-full max-w-[520px] flex-col items-center gap-3 px-[14px] pb-3 pt-3`}
    >
      <header className="flex items-center justify-between" style={{ width: 'var(--panel-width)' }}>
        <div className="flex items-center gap-1">
          <div className="flex flex-col">
            <span className="font-display text-2xl font-bold leading-none">Hamlet</span>
            <span className="text-xs font-bold" style={{ color: 'var(--ink-soft)' }}>
              {subtitle}
            </span>
          </div>
          <HowToPlayButton rule={s.rule} />
        </div>
        <RuleChip rule={s.rule} />
        <ScorePill score={s.score} delta={preview?.delta ?? null} />
      </header>

      <Board
        cells={cells}
        selected={view.selected}
        ghost={tile}
        preview={preview}
        lastPlaced={view.lastPlaced}
        highlight={inspect}
        onTap={(cell) => {
          setQueueTile(null);
          onTap(cell);
        }}
      />

      <section className="flex flex-col gap-2" style={{ width: 'var(--panel-width)' }}>
        {view.error && (
          <p className="rounded-xl px-3 py-2 text-sm font-bold" style={{ background: 'var(--card)', color: 'var(--neg)' }}>
            {view.error}
          </p>
        )}
        {info && (
          <button type="button" className="card px-3 py-2 text-left text-sm" onClick={clearInspect}>
            <span className="font-display font-bold">{info.name}</span>
            {info.points !== null ? (
              <>
                {' '}
                · scoring <b>{info.points}</b> now
              </>
            ) : (
              ' · coming up'
            )}
            <span className="block" style={{ color: 'var(--ink-soft)' }}>
              {info.rule}
            </span>
          </button>
        )}
        {tile ? (
          <>
            {coach && <CoachMarks selected={view.selected !== null} placed={s.placements.length} />}
            <TileTray
              current={tile}
              next={upcoming(s)}
              left={s.totalTiles - s.placements.length}
              onInspect={(kind) => {
                onInspect(null);
                setQueueTile((k) => (k === kind ? null : kind));
              }}
            />
            <button type="button" className="btn-primary w-full" disabled={view.selected === null || view.pending} onClick={onBuild}>
              {view.selected === null
                ? `Tap a square to place the ${TILE_INFO[tile].name}`
                : `Build ${TILE_INFO[tile].name} here${preview ? ` (${preview.delta >= 0 ? '+' : '−'}${Math.abs(preview.delta)})` : ''}`}
            </button>
          </>
        ) : (
          finishedPanel
        )}
      </section>
    </main>
  );
};
