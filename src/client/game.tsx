import '@fontsource-variable/fraunces';
import '@fontsource-variable/nunito';
import './index.css';

import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { GameStateResponse, ResultsResponse } from '../shared/api';
import { FreeBuild } from './game/FreeBuild';
import { JoinButton } from './game/JoinButton';
import { savePendingTown } from './game/pendingTown';
import { PlayScreen } from './game/PlayScreen';
import { ResultsSheet } from './game/ResultsSheet';
import { armMusic, playFinish } from './game/sound';
import { TopTowns } from './game/TopTowns';
import { useGame } from './game/useGame';
import { useResults } from './game/useResults';
import { api } from './lib/api';
import { showLoginPrompt, showToast } from './lib/platform';

const SHARE_COPY: Record<'already_shared' | 'not_finished' | 'logged_out', string> = {
  already_shared: 'You already posted today’s town.',
  not_finished: 'Finish your town first.',
  logged_out: 'Log in to post your town.',
};

const ResultsActions = ({
  s,
  shared,
  onTopTowns,
  onFreeBuild,
}: {
  s: GameStateResponse;
  /** Already posted today's town: the button shows that instead of offering to post again. */
  shared: boolean;
  onTopTowns: () => void;
  onFreeBuild: () => void;
}) => {
  const [sharing, setSharing] = useState<'idle' | 'busy' | 'done'>(shared ? 'done' : 'idle');

  const share = async () => {
    setSharing('busy');
    try {
      const res = await api.share();
      if (res.ok) {
        showToast('Your town is in the comments');
        setSharing('done');
      } else {
        showToast(SHARE_COPY[res.reason]);
        setSharing(res.reason === 'already_shared' ? 'done' : 'idle');
      }
    } catch {
      showToast('Couldn’t post right now. Try again in a moment.');
      setSharing('idle');
    }
  };

  const login = () => {
    try {
      savePendingTown(localStorage, s.day, s.placements);
    } catch {
      // storage unavailable: the player can still log in, the practice town just isn't kept
    }
    showLoginPrompt();
  };

  return (
    <div className="flex flex-col gap-2">
      {s.loggedIn ? (
        <div className="flex flex-col gap-1">
          {/* Devvit rules: posted from the player's account, only on this tap, as a reply to the pinned comment. */}
          <button type="button" className="btn-primary w-full" disabled={sharing !== 'idle'} onClick={() => void share()}>
            {sharing === 'done' ? 'Shared in the comments ✓' : sharing === 'busy' ? 'Posting…' : 'Share my town in the comments'}
          </button>
          {sharing === 'idle' && (
            <p className="text-center text-xs" style={{ color: 'var(--ink-soft)' }}>
              {s.username ? `Posts a reply as u/${s.username}.` : 'Posts a reply from your account.'}
            </p>
          )}
        </div>
      ) : (
        <button type="button" className="btn-primary w-full" onClick={login}>
          Log in to save your score and streak
        </button>
      )}
      <div className="flex gap-2">
        {s.loggedIn && (
          <button type="button" className="btn-quiet flex-1" onClick={onTopTowns}>
            Top towns
          </button>
        )}
        <button type="button" className="btn-quiet flex-1" onClick={onFreeBuild}>
          Free build
        </button>
      </div>
      {s.loggedIn && <JoinButton />}
    </div>
  );
};

const FinishedPanel = ({
  s,
  results,
  error,
  onTopTowns,
  onFreeBuild,
}: {
  s: GameStateResponse;
  results: ResultsResponse | null;
  error: string | null;
  onTopTowns: () => void;
  onFreeBuild: () => void;
}) =>
  results ? (
    <ResultsSheet
      results={results}
      loggedIn={s.loggedIn}
      actions={<ResultsActions s={s} shared={results.shared} onTopTowns={onTopTowns} onFreeBuild={onFreeBuild} />}
    />
  ) : (
    <div className="card p-4 text-center">
      <p className="font-display text-xl font-bold">Your hamlet is complete!</p>
      <p style={{ color: 'var(--ink-soft)' }}>{error ?? `Final score ${s.score} · tallying the village…`}</p>
    </div>
  );

export const App = () => {
  const { view, tap, buildSelected, inspect, setInspect, reload, justFinished } = useGame();
  const s = view.server;
  const { results, error } = useResults(s);
  const chimed = useRef(false);
  useEffect(() => armMusic(), []);
  useEffect(() => {
    // The medal chime plays once, when the results for a town finished in this visit arrive.
    if (!justFinished || !results || chimed.current) return;
    chimed.current = true;
    playFinish(results.medal, 0.3);
  }, [justFinished, results]);
  const [mode, setMode] = useState<'daily' | 'free'>('daily');
  const [showTop, setShowTop] = useState(false);

  if (mode === 'free') return <FreeBuild onExit={() => setMode('daily')} />;

  if (!s) {
    return (
      <main className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="font-display text-3xl font-bold">Hamlet</p>
        <p style={{ color: 'var(--ink-soft)' }}>{view.error ?? 'Clearing the plot…'}</p>
        {view.error && (
          <button type="button" className="btn-primary px-6" onClick={() => void reload()}>
            Try again
          </button>
        )}
      </main>
    );
  }

  return (
    <>
      <PlayScreen
        s={s}
        view={view}
        subtitle={`Day ${s.day}${s.loggedIn ? '' : ' · practice'}`}
        inspect={inspect}
        onInspect={setInspect}
        onTap={tap}
        onBuild={buildSelected}
        coach
        modeLink={
          s.placements.length === 0 && !s.finished
            ? { label: 'Try Free build first (not scored)', onClick: () => setMode('free') }
            : null
        }
        finishedPanel={
          <FinishedPanel
            s={s}
            results={results}
            error={error}
            onTopTowns={() => setShowTop(true)}
            onFreeBuild={() => setMode('free')}
          />
        }
      />
      {showTop && results && <TopTowns s={s} results={results} onClose={() => setShowTop(false)} />}
    </>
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
