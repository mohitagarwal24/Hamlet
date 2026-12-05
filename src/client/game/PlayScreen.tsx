import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { GameStateResponse } from '../../shared/api';
import { previewPlacement } from '../../shared/game/score';
import { TILE_INFO } from '../../shared/game/tiles';
import type { TileKind } from '../../shared/game/types';
import { inspectInfo } from './inspect';
import type { InspectInfo } from './inspect';
import { Board } from './Board';
import { CoachMarks } from './CoachMarks';
import { boardOf, currentTile, upcoming } from './gameState';
import type { GameView } from './gameState';
import { RuleChip } from './RuleChip';
import { HowToPlayButton } from './HowToPlay';
import { ScorePill } from './ScorePill';
import { SoundButton } from './SoundButton';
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
  /** A small link under the Build button, e.g. to switch between the daily and Free build. */
  modeLink?: { label: string; onClick: () => void } | null;
};

/**
 * Details of a tapped tile. It covers the tray (or the top of the results) instead of pushing the
 * layout down, so looking at a tile never makes the page scroll. Tap it to close.
 */
const InspectCard = ({ info, onClose, className }: { info: InspectInfo; onClose: () => void; className: string }) => (
  <button
    type="button"
    className={`card anim-pop z-10 flex flex-col justify-center overflow-hidden px-3 py-2 text-left text-sm ${className}`}
    style={{ borderColor: 'var(--gold)', borderWidth: 2 }}
    onClick={onClose}
    aria-label={`${info.name} details. Tap to close.`}
  >
    <span className="flex w-full items-baseline justify-between gap-2">
      <span>
        <span className="font-display text-base font-bold">{info.name}</span>
        {info.points !== null ? (
          <>
            {' '}
            · scoring <b>{info.points}</b> now
          </>
        ) : (
          ' · coming up'
        )}
      </span>
      <span aria-hidden="true" className="text-xs font-bold" style={{ color: 'var(--ink-soft)' }}>
        ✕
      </span>
    </span>
    <span className="block leading-snug" style={{ color: 'var(--ink-soft)' }}>
      {info.rule}
    </span>
  </button>
);

export const PlayScreen = ({
  s,
  view,
  subtitle,
  inspect,
  onInspect,
  onTap,
  onBuild,
  coach,
  finishedPanel,
  modeLink = null,
}: PlayScreenProps) => {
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
    <main className={`game-layout ${s.finished ? 'is-finished' : ''}`}>
      {/* Equal side columns keep the rule chip centred over the board, whatever the title and score widths. */}
      <header className="game-header grid grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-1 min-[400px]:gap-2">
        <div className="flex flex-col justify-self-start">
          <span className="font-display text-2xl font-bold leading-none">Hamlet</span>
          {/* The speaker sits beside the day, where the column has room: the right side has none to spare on phones. */}
          <span className="mt-0.5 flex items-center gap-1.5">
            <span className="text-xs font-bold" style={{ color: 'var(--ink-soft)' }}>
              {subtitle}
            </span>
            <SoundButton />
          </span>
        </div>
        <div className="min-w-0 max-w-full justify-self-center">
          <RuleChip rule={s.rule} />
        </div>
        <div className="flex items-center gap-1 justify-self-end min-[400px]:gap-1.5">
          <HowToPlayButton rule={s.rule} />
          <ScorePill score={s.score} delta={preview?.delta ?? null} />
        </div>
      </header>

      <div className="game-board">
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
      </div>

      <section className="game-panel flex flex-col gap-2">
        {view.error && (
          <p className="rounded-xl px-3 py-2 text-sm font-bold" style={{ background: 'var(--card)', color: 'var(--neg)' }}>
            {view.error}
          </p>
        )}
        {tile ? (
          <>
            {coach && <CoachMarks selected={view.selected !== null} placed={s.placements.length} />}
            <div className="relative">
              <TileTray
                current={tile}
                next={upcoming(s)}
                left={s.totalTiles - s.placements.length}
                onInspect={(kind) => {
                  onInspect(null);
                  setQueueTile((k) => (k === kind ? null : kind));
                }}
              />
              {info && <InspectCard info={info} onClose={clearInspect} className="absolute inset-0" />}
            </div>
            <button type="button" className="btn-primary w-full" disabled={view.selected === null || view.pending} onClick={onBuild}>
              {view.selected === null
                ? `Tap a square to place the ${TILE_INFO[tile].name}`
                : `Build ${TILE_INFO[tile].name} here${preview ? ` (${preview.delta >= 0 ? '+' : '−'}${Math.abs(preview.delta)})` : ''}`}
            </button>
            {modeLink && (
              <button
                type="button"
                className="self-center px-2 py-0.5 text-sm font-bold underline underline-offset-2"
                style={{ color: 'var(--ink-soft)' }}
                onClick={modeLink.onClick}
              >
                {modeLink.label}
              </button>
            )}
          </>
        ) : (
          <div className="relative">
            {finishedPanel}
            {info && <InspectCard info={info} onClose={clearInspect} className="absolute inset-x-0 top-0 min-h-[100px]" />}
          </div>
        )}
      </section>
    </main>
  );
};
