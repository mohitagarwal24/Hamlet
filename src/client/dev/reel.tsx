// Dev-only: the app-catalog featuring video, rendered one exact frame at a time so
// scripts/brand-assets.mjs can screenshot each frame into an MP4. Never bundled into the Reddit build.
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { signed } from '../../shared/game/balance';
import { applyPlacements } from '../../shared/game/board';
import { previewPlacement, scoreBoard } from '../../shared/game/score';
import { isTileKind } from '../../shared/game/types';
import type { Board, Puzzle, TileKind } from '../../shared/game/types';
import { TileArt } from '../game/TileArt';
import { FADE, GHOST, HOLD, INTRO, STEP } from './reelTiming';

const PARCHMENT = 'radial-gradient(120% 90% at 30% 0%, #f8efd9 40%, #e8d9b8 100%)';
const INK = '#3b2f22';
const INK_SOFT = '#6b5b47';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;

type Step = { cell: number; tile: TileKind; before: Board; after: Board; deltas: Map<number, number>; from: number; to: number };

const buildSteps = (puzzle: Puzzle, placements: number[]): Step[] =>
  placements.map((cell, i) => {
    const before = applyPlacements(puzzle, placements.slice(0, i));
    const after = applyPlacements(puzzle, placements.slice(0, i + 1));
    const tile = puzzle.tiles[i] ?? 'cottage';
    const preview = previewPlacement(before, cell, tile, puzzle.rule);
    return {
      cell,
      tile,
      before,
      after,
      deltas: new Map(preview.cellDeltas.map((d) => [d.cell, d.delta])),
      from: scoreBoard(before, puzzle.rule).total,
      to: preview.total,
    };
  });

type Scene = {
  board: Board;
  ghost: { cell: number; tile: TileKind } | null;
  dropped: { cell: number; t: number } | null;
  deltas: { map: Map<number, number>; rise: number; alpha: number } | null;
  score: number;
  next: TileKind[];
  outro: number;
};

const sceneAt = (puzzle: Puzzle, steps: Step[], frame: number): Scene => {
  const empty = applyPlacements(puzzle, []);
  const done = steps.length * STEP;
  const f = frame - INTRO;
  if (f < 0) return { board: empty, ghost: null, dropped: null, deltas: null, score: 0, next: puzzle.tiles.slice(0, 3), outro: 0 };
  if (f >= done) {
    const last = steps[steps.length - 1];
    return {
      board: last ? last.after : empty,
      ghost: null,
      dropped: null,
      deltas: null,
      score: last ? last.to : 0,
      next: [],
      outro: clamp01((f - done - HOLD) / FADE),
    };
  }
  const index = Math.floor(f / STEP);
  const t = f % STEP;
  const step = steps[index];
  if (!step) return { board: empty, ghost: null, dropped: null, deltas: null, score: 0, next: [], outro: 0 };
  if (t < GHOST) {
    return {
      board: step.before,
      ghost: { cell: step.cell, tile: step.tile },
      dropped: null,
      deltas: { map: step.deltas, rise: 0, alpha: clamp01(t / 3) },
      score: step.from,
      next: puzzle.tiles.slice(index, index + 3),
      outro: 0,
    };
  }
  const u = (t - GHOST) / (STEP - GHOST);
  return {
    board: step.after,
    ghost: null,
    dropped: { cell: step.cell, t: easeOut((t - GHOST) / 5) },
    deltas: { map: step.deltas, rise: easeOut(u), alpha: 1 - clamp01((u - 0.45) / 0.55) },
    score: Math.round(step.from + (step.to - step.from) * easeOut((t - GHOST) / 6)),
    next: puzzle.tiles.slice(index + 1, index + 4),
    outro: 0,
  };
};

const BOARD = 720;
const GAP = 10;
const PAD = 16;
const CELL = (BOARD - PAD * 2 - GAP * 4) / 5;

const ReelBoard = ({ scene }: { scene: Scene }) => (
  <div
    style={{
      width: BOARD,
      height: BOARD,
      padding: PAD,
      gap: GAP,
      display: 'grid',
      gridTemplateColumns: `repeat(5, ${CELL}px)`,
      gridTemplateRows: `repeat(5, ${CELL}px)`,
      borderRadius: 48,
      background: 'var(--board)',
      boxShadow: 'inset 0 -10px 0 var(--board-edge), 0 4px 0 rgba(59,47,34,0.18), 0 24px 60px rgba(59,47,34,0.18)',
    }}
  >
    {scene.board.map((content, cell) => {
      const isGhost = scene.ghost?.cell === cell;
      const drop = scene.dropped?.cell === cell ? scene.dropped.t : 1;
      const delta = scene.deltas?.map.get(cell);
      return (
        <div
          key={cell}
          style={{
            position: 'relative',
            borderRadius: 24,
            background: content === null ? 'var(--plot)' : 'transparent',
            boxShadow: content === null ? 'inset 0 5px 0 rgba(0,0,0,0.08), inset 0 -3px 0 var(--plot-hi)' : undefined,
            outline: isGhost ? '6px solid var(--gold)' : undefined,
            outlineOffset: 2,
          }}
        >
          {content !== null && (
            <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-28 * (1 - drop)}px) scale(${1 + 0.22 * (1 - drop)})` }}>
              <TileArt kind={content} flat={!isTileKind(content)} />
            </div>
          )}
          {isGhost && scene.ghost && (
            <div style={{ position: 'absolute', inset: 0 }}>
              <TileArt kind={scene.ghost.tile} ghost />
            </div>
          )}
          {delta !== undefined && scene.deltas && (
            <span
              style={{
                position: 'absolute',
                top: -14,
                left: '50%',
                transform: `translate(-50%, ${-34 * scene.deltas.rise}px)`,
                opacity: scene.deltas.alpha,
                zIndex: 2,
                padding: '0 14px',
                borderRadius: 999,
                font: '800 30px/42px var(--font-body)',
                background: delta > 0 ? 'var(--pos)' : 'var(--neg)',
                color: 'var(--chip-ink)',
              }}
            >
              {signed(delta)}
            </span>
          )}
        </div>
      );
    })}
  </div>
);

const Tray = ({ next }: { next: TileKind[] }) => (
  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18, height: 132 }}>
    {next.map((kind, i) => (
      <div key={`${i}-${kind}`} style={{ width: i === 0 ? 124 : 84, height: i === 0 ? 124 : 84, opacity: i === 0 ? 1 : 0.6 }}>
        <TileArt kind={kind} />
      </div>
    ))}
  </div>
);

const Label = ({ children }: { children: string }) => (
  <span style={{ font: '800 22px var(--font-body)', letterSpacing: '0.08em', textTransform: 'uppercase', color: INK_SOFT }}>{children}</span>
);

export const ReelScene = ({ puzzle, placements, frame }: { puzzle: Puzzle; placements: number[]; frame: number }) => {
  const steps = buildSteps(puzzle, placements);
  const scene = sceneAt(puzzle, steps, frame);
  return (
    <div style={{ width: 1500, height: 1000, background: PARCHMENT, position: 'relative', display: 'flex', alignItems: 'center', padding: '0 80px', gap: 60 }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18, position: 'relative', height: 640, justifyContent: 'center' }}>
        <span className="font-display" style={{ fontSize: 132, fontWeight: 700, lineHeight: 1, color: INK, letterSpacing: '-0.01em' }}>
          Hamlet
        </span>
        <span style={{ font: '800 34px/1.25 var(--font-body)', color: INK_SOFT }}>A new tiny village every day</span>
        <div style={{ position: 'relative', height: 300, marginTop: 34 }}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', gap: 56, opacity: 1 - clamp01(scene.outro * 2) }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Label>Next tiles</Label>
              <Tray next={scene.next} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Label>Score</Label>
              <span className="font-display" style={{ fontSize: 112, fontWeight: 700, lineHeight: '132px', color: INK, fontVariantNumeric: 'tabular-nums' }}>
                {scene.score}
              </span>
            </div>
          </div>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: 30, opacity: clamp01(scene.outro * 2 - 1) }}>
            <span style={{ font: '800 34px/1.35 var(--font-body)', color: INK, whiteSpace: 'nowrap' }}>
              Same plot. Same 15 tiles.
              <br />
              How does your town compare?
            </span>
            <span
              style={{
                alignSelf: 'flex-start',
                padding: '22px 44px',
                borderRadius: 999,
                font: '800 32px var(--font-body)',
                background: '#2e7d46',
                color: '#fff',
                boxShadow: '0 6px 0 #1f5a31',
              }}
            >
              Build today’s hamlet
            </span>
          </div>
        </div>
      </div>
      <ReelBoard scene={scene} />
    </div>
  );
};

/** Listens for `reel-frame` events (detail = frame number) from the export script. */
export const Reel = ({ puzzle, placements }: { puzzle: Puzzle; placements: number[] }) => {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const onFrame = (event: Event) => {
      if (event instanceof CustomEvent && typeof event.detail === 'number') {
        const next: number = event.detail;
        flushSync(() => setFrame(next));
      }
    };
    window.addEventListener('reel-frame', onFrame);
    return () => window.removeEventListener('reel-frame', onFrame);
  }, []);
  return <ReelScene puzzle={puzzle} placements={placements} frame={frame} />;
};
