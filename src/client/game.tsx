import '@fontsource-variable/fraunces';
import '@fontsource-variable/nunito';
import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { GameStateResponse, ResultsResponse } from '../shared/api';
import { FreeBuild } from './game/FreeBuild';
import { JoinButton } from './game/JoinButton';
import { savePendingTown } from './game/pendingTown';
import { sharePreview } from './game/sharePreview';
import { PlayScreen } from './game/PlayScreen';
import { ResultsSheet } from './game/ResultsSheet';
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
  results,
  onTopTowns,
  onFreeBuild,
}: {
  s: GameStateResponse;
  results: ResultsResponse;
  onTopTowns: () => void;
  onFreeBuild: () => void;
}) => {
  const [sharing, setSharing] = useState<'idle' | 'confirm' | 'busy' | 'done'>('idle');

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
      {s.loggedIn && sharing === 'confirm' ? (
        <div className="flex flex-col gap-2 rounded-2xl p-3" style={{ background: 'var(--bg)' }} role="dialog" aria-label="Confirm your reply">
          <p className="text-sm font-bold">
            Post this reply from your account{s.username ? `, u/${s.username}` : ''}?
          </p>
          <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl p-2 text-[13px] leading-snug" style={{ background: 'var(--card)', fontFamily: 'inherit' }}>
            {sharePreview(s, results)}
          </pre>
          <p className="text-xs" style={{ color: 'var(--ink-soft)' }}>
            It appears under the pinned “Share your hamlet” comment on this post, with your username.
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn-quiet flex-1" onClick={() => setSharing('idle')}>
              Cancel
            </button>
            <button type="button" className="btn-primary flex-1" onClick={() => void share()}>
              Post reply
            </button>
          </div>
        </div>
      ) : s.loggedIn ? (
        <button
          type="button"
          className="btn-primary w-full"
          disabled={sharing === 'busy' || sharing === 'done'}
          onClick={() => setSharing('confirm')}
        >
          {sharing === 'done' ? 'Shared in the comments' : sharing === 'busy' ? 'Posting…' : 'Share my town in the comments'}
        </button>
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
      actions={<ResultsActions s={s} results={results} onTopTowns={onTopTowns} onFreeBuild={onFreeBuild} />}
    />
  ) : (
    <div className="card p-4 text-center">
      <p className="font-display text-xl font-bold">Your hamlet is complete!</p>
      <p style={{ color: 'var(--ink-soft)' }}>{error ?? `Final score ${s.score} · tallying the village…`}</p>
    </div>
  );

export const App = () => {
  const { view, tap, buildSelected, inspect, setInspect, reload } = useGame();
  const s = view.server;
  const { results, error } = useResults(s);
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
        subtitle={`Day ${s.day}${s.loggedIn ? '' : ' · practice (not saved)'}`}
        inspect={inspect}
        onInspect={setInspect}
        onTap={tap}
        onBuild={buildSelected}
        coach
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
