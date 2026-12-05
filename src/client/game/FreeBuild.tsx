import { useCallback, useReducer, useState } from 'react';
import type { GameStateResponse } from '../../shared/api';
import { generatePuzzle } from '../../shared/game/generate';
import { INITIAL_VIEW, gameReducer, localPlace, onCellTap } from './gameState';
import { PlayScreen } from './PlayScreen';
import { playFinish, playPlacement, playSelect } from './sound';

const freeState = (seed: number): GameStateResponse => {
  const p = generatePuzzle(seed);
  return {
    day: p.day,
    isToday: false,
    loggedIn: false,
    username: null,
    terrain: p.terrain,
    rule: p.rule,
    totalTiles: p.tiles.length,
    placements: [],
    revealed: p.tiles,
    score: 0,
    finished: false,
    streak: 0,
    playersToday: 0,
  };
};

const randomSeed = (): number => 10_000 + Math.floor(Math.random() * 90_000);

/** Unscored building on a random plot, before or after the daily. */
export const FreeBuild = ({ onExit }: { onExit: () => void }) => {
  const [view, dispatch] = useReducer(gameReducer, INITIAL_VIEW, (v) => ({ ...v, server: freeState(randomSeed()) }));
  const [inspect, setInspect] = useState<number | null>(null);
  const s = view.server;

  const build = useCallback(
    (cell: number) => {
      if (!s) return;
      playPlacement(s, cell);
      const next = localPlace(s, cell);
      dispatch({ type: 'select', cell });
      dispatch({ type: 'placeDone', state: next });
      // After the last tile's own sound has rung out.
      if (next.finished) playFinish(null, 0.4);
    },
    [s]
  );

  if (!s) return null;
  return (
    <PlayScreen
      s={s}
      view={view}
      subtitle="Free build · not scored"
      inspect={inspect}
      onInspect={setInspect}
      coach={false}
      modeLink={{ label: 'Back to today’s hamlet', onClick: onExit }}
      onTap={(cell) => {
        const r = onCellTap(view, cell);
        setInspect(r.kind === 'inspect' ? cell : null);
        if (r.kind === 'select') {
          playSelect();
          dispatch({ type: 'select', cell });
        }
        if (r.kind === 'build') build(cell);
      }}
      onBuild={() => view.selected !== null && build(view.selected)}
      finishedPanel={
        <div className="card anim-slide-up flex flex-col gap-3 p-4 text-center">
          <p className="font-display text-2xl font-bold">Free build: {s.score} pts</p>
          <div className="flex gap-2">
            <button type="button" className="btn-quiet flex-1" onClick={onExit}>
              Back to today
            </button>
            <button type="button" className="btn-primary flex-1" onClick={() => dispatch({ type: 'loaded', state: freeState(randomSeed()) })}>
              New plot
            </button>
          </div>
        </div>
      }
    />
  );
};
