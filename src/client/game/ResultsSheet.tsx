import type { ReactNode } from 'react';
import type { ResultsResponse } from '../../shared/api';
import { Countdown } from './Countdown';
import { Histogram } from './Histogram';
import { MedalBadge } from './MedalBadge';
import { medalLabel, percentileLine } from './resultsCopy';

type ResultsSheetProps = { results: ResultsResponse; loggedIn: boolean; actions?: ReactNode };

export const ResultsSheet = ({ results: r, loggedIn, actions }: ResultsSheetProps) => (
  <section className="card anim-slide-up flex w-full flex-col gap-3 p-4" aria-label="Your results">
    <div className="flex items-center gap-3">
      <span className="anim-pop">
        <MedalBadge medal={r.medal} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-4xl font-bold leading-none">
          {r.score}
          <span className="ml-1 text-base font-bold" style={{ color: 'var(--ink-soft)' }}>
            pts
          </span>
        </p>
        <p className={`text-sm font-extrabold ${r.medal === 'none' ? '' : 'anim-shimmer'}`} style={{ color: 'var(--accent)' }}>
          {medalLabel(r.medal) || 'Keep building — tomorrow’s a new plot!'}
        </p>
        <p className="text-sm" style={{ color: 'var(--ink-soft)' }}>
          The Mayor built <b style={{ color: 'var(--ink)' }}>{r.mayorScore}</b>
        </p>
      </div>
    </div>

    <div>
      <p className="mb-5 text-sm font-bold">{percentileLine(r)}</p>
      <Histogram buckets={r.histogram} yours={r.yourBucket} />
    </div>

    <div className="flex items-center justify-between text-sm">
      {loggedIn ? (
        <span>
          <b>{r.streak}</b>-day streak <span style={{ color: 'var(--ink-soft)' }}>· best {r.bestStreak}</span>
        </span>
      ) : (
        <span style={{ color: 'var(--ink-soft)' }}>Practice run — not saved</span>
      )}
      <span className="text-right" style={{ color: 'var(--ink-soft)' }}>
        Next hamlet in <Countdown until={r.nextDayStartsAt} />
      </span>
    </div>

    {actions}
  </section>
);
