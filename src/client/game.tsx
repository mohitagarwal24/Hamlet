import '@fontsource-variable/fraunces';
import '@fontsource-variable/nunito';
import './index.css';

import { StrictMode, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { previewPlacement, scoreBoard } from '../shared/game/score';
import { TILE_INFO } from '../shared/game/tiles';
import { isTileKind } from '../shared/game/types';
import { Board } from './game/Board';
import { CoachMarks } from './game/CoachMarks';
import { ResultsSheet } from './game/ResultsSheet';
import { useResults } from './game/useResults';
import { boardOf, currentTile, upcoming } from './game/gameState';
import { RuleChip } from './game/RuleChip';
import { ScorePill } from './game/ScorePill';
import { TileTray } from './game/TileTray';
import { useGame } from './game/useGame';

export const App = () => {
  const { view, tap, buildSelected, inspect, setInspect } = useGame();
  const s = view.server;
  const { results, error: resultsError } = useResults(s);
  const cells = useMemo(() => (s ? boardOf(s) : []), [s]);
  const tile = s ? currentTile(s) : null;
  const preview = useMemo(
    () => (s && tile && view.selected !== null ? previewPlacement(cells, view.selected, tile, s.rule) : null),
    [s, tile, view.selected, cells]
  );

  if (!s) {
    return (
      <main className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="font-display text-3xl font-bold">Hamlet</p>
        <p style={{ color: 'var(--ink-soft)' }}>{view.error ?? 'Clearing the plot…'}</p>
      </main>
    );
  }

  const inspected = inspect !== null ? cells[inspect] : null;
  const inspectedPoints = inspect !== null ? (scoreBoard(cells, s.rule).perCell[inspect] ?? 0) : 0;

  return (
    <main
      className={`game-layout ${s.finished ? 'is-finished' : ''} mx-auto flex h-full max-w-[520px] flex-col items-center justify-center gap-3 overflow-hidden px-[14px] pb-3 pt-3`}
    >
      <header className="flex items-center justify-between" style={{ width: 'var(--panel-width)' }}>
        <div className="flex flex-col">
          <span className="font-display text-2xl font-bold leading-none">Hamlet</span>
          <span className="text-xs font-bold" style={{ color: 'var(--ink-soft)' }}>
            Day {s.day}
            {!s.loggedIn && ' · practice (not saved)'}
          </span>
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
        onTap={tap}
      />

      <section className="flex flex-col gap-2" style={{ width: 'var(--panel-width)' }}>
        {view.error && (
          <p className="rounded-xl px-3 py-2 text-sm font-bold" style={{ background: 'var(--card)', color: 'var(--neg)' }}>
            {view.error}
          </p>
        )}
        {inspected && isTileKind(inspected) ? (
          <button type="button" className="card px-3 py-2 text-left text-sm" onClick={() => setInspect(null)}>
            <span className="font-display font-bold">{TILE_INFO[inspected].name}</span> · scoring{' '}
            <b>{inspectedPoints}</b> now
            <span className="block" style={{ color: 'var(--ink-soft)' }}>
              {TILE_INFO[inspected].rule}
            </span>
          </button>
        ) : null}
        {tile ? (
          <>
            <CoachMarks selected={view.selected !== null} placed={s.placements.length} />
            <TileTray
              current={tile}
              next={upcoming(s)}
              left={s.totalTiles - s.placements.length}
              onInspect={() => setInspect(null)}
            />
            <button
              type="button"
              className="btn-primary w-full"
              disabled={view.selected === null || view.pending}
              onClick={buildSelected}
            >
              {view.selected === null
                ? `Tap a square to place the ${TILE_INFO[tile].name}`
                : `Build ${TILE_INFO[tile].name} here${preview ? ` (${preview.delta >= 0 ? '+' : '−'}${Math.abs(preview.delta)})` : ''}`}
            </button>
          </>
        ) : results ? (
          <ResultsSheet results={results} loggedIn={s.loggedIn} />
        ) : (
          <div className="card p-4 text-center">
            <p className="font-display text-xl font-bold">Your hamlet is complete!</p>
            <p style={{ color: 'var(--ink-soft)' }}>{resultsError ?? `Final score ${s.score} · tallying the village…`}</p>
          </div>
        )}
      </section>
    </main>
  );
};

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
