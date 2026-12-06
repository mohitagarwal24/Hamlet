import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import type { SplashResponse } from '../../shared/api';
import { LAUNCH_DATE_UTC } from '../../shared/days';
import { RULES } from '../../shared/game/rulesOfDay';
import { MedalBadge } from '../game/MedalBadge';
import { MiniBoard } from '../game/MiniBoard';
import { SunIcon } from '../game/RuleChip';
import { medalLabel } from '../game/resultsCopy';
import { api } from '../lib/api';
import { context, navigateTo, requestExpandedMode } from '../lib/platform';

const dateLabel = (day: number): string =>
  new Date(LAUNCH_DATE_UTC + (day - 1) * 86_400_000).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

const postUrl = (postId: string): string =>
  `https://www.reddit.com/r/${context.subredditName}/comments/${postId.replace(/^t3_/, '')}`;

const boardSizeFor = (w: number, h: number): number =>
  Math.round(Math.max(80, Math.min(h * 0.38, w * 0.3, 160)));

export const Splash = () => {
  const [data, setData] = useState<SplashResponse | null>(null);
  const [boardSize, setBoardSize] = useState(() => boardSizeFor(window.innerWidth, window.innerHeight));
  useEffect(() => {
    const onResize = () => setBoardSize(boardSizeFor(window.innerWidth, window.innerHeight));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useEffect(() => {
    api.getSplash().then(setData, () => setData(null));
  }, []);

  const open = (e: MouseEvent) => requestExpandedMode(e.nativeEvent, 'game');
  const played = data?.played ?? null;
  const showNewDay = data !== null && !data.isToday && data.todayPostId !== null;

  return (
    <main className="mx-auto flex h-full max-w-[640px] flex-col justify-center gap-2.5 px-4 py-3">
      <header className="flex items-baseline justify-between">
        <h1 className="font-display text-[28px] font-bold leading-none">Hamlet</h1>
        <span className="text-xs font-bold" style={{ color: 'var(--ink-soft)' }}>
          {data ? `Day ${data.day} · ${dateLabel(data.day)}` : 'A daily village puzzle'}
        </span>
      </header>

      {showNewDay && data?.todayPostId && (
        <button
          type="button"
          className="flex min-h-[40px] items-center justify-between rounded-xl px-3 text-sm font-bold"
          style={{ background: 'var(--gold)', color: '#2b2116' }}
          onClick={() => data.todayPostId && navigateTo(postUrl(data.todayPostId))}
        >
          A new hamlet is ready <span aria-hidden="true">→</span>
        </button>
      )}

      <div className="flex items-center gap-3">
        <MiniBoard terrain={data?.terrain ?? []} size={boardSize} label="Today’s empty plot" />
        <div className="min-w-0 flex-1">
          {played ? (
            // Once today's town is built, the card shows how it went: the medal from the results card.
            <div className="flex items-center gap-2">
              <span className="anim-pop shrink-0">
                <MedalBadge medal={played.medal} size={52} />
              </span>
              <div className="min-w-0">
                <p className="font-display text-3xl font-bold leading-none">
                  {played.score}
                  <span className="ml-1 text-sm font-bold" style={{ color: 'var(--ink-soft)' }}>
                    pts
                  </span>
                </p>
                <p className="text-sm font-extrabold leading-tight" style={{ color: 'var(--accent)' }}>
                  {played.medal === 'none'
                    ? 'Today’s town is built'
                    : played.medal === 'mayor'
                      ? medalLabel(played.medal)
                      : `${medalLabel(played.medal)} medal`}
                </p>
              </div>
            </div>
          ) : data ? (
            <>
              <p className="flex items-center gap-1.5 font-display text-lg font-bold leading-tight">
                <SunIcon size={18} /> {RULES[data.rule].name}
              </p>
              <p className="text-sm leading-snug">{RULES[data.rule].description}</p>
            </>
          ) : (
            <p className="text-sm leading-snug">Build a tiny village. Same plot, same tiles, for everyone.</p>
          )}
          <p className="mt-1 text-xs font-bold" style={{ color: 'var(--ink-soft)' }}>
            {data && data.playersToday > 0 && `${data.playersToday} villager${data.playersToday === 1 ? '' : 's'} built here`}
            {data && data.playersToday > 0 && data.streak > 0 && ' · '}
            {data && data.streak > 0 && `${data.streak}-day streak`}
          </p>
        </div>
      </div>

      <button type="button" className="btn-primary w-full px-4" onClick={open}>
        {played
          ? 'See your results'
          : data && !data.isToday
            ? `Play Day ${data.day}`
            : 'Build today’s hamlet'}
      </button>
    </main>
  );
};
