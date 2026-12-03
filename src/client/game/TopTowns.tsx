import { useEffect } from 'react';
import type { GameStateResponse, ResultsResponse } from '../../shared/api';
import { MiniBoard } from './MiniBoard';

type TopTownsProps = { s: GameStateResponse; results: ResultsResponse; onClose: () => void };

export const TopTowns = ({ s, results: r, onClose }: TopTownsProps) => {
  const towns = [
    ...r.topTowns.map((t) => ({ name: `u/${t.username}`, score: t.score, placements: t.placements, mayor: false })),
    { name: 'The Mayor', score: r.mayorScore, placements: r.mayorPlacements, mayor: true },
  ];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center p-3 sm:items-center"
      style={{ background: 'rgba(20, 16, 10, 0.45)' }}
      role="dialog"
      aria-label="Top towns"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card anim-slide-up flex max-h-[92dvh] w-full max-w-[460px] flex-col gap-3 overflow-y-auto p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Today’s finest hamlets</h2>
          <button type="button" className="btn-quiet px-4" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {towns.map((t) => (
            <figure key={t.name} className="flex flex-col items-center gap-1">
              <MiniBoard terrain={s.terrain} placements={t.placements} tiles={r.tiles} size={132} label={`${t.name}'s town`} />
              <figcaption className="text-center text-sm">
                <b style={{ color: t.mayor ? 'var(--gold-ink)' : 'var(--ink)' }}>{t.name}</b> · {t.score}
              </figcaption>
            </figure>
          ))}
        </div>
        {r.top.length > 0 && (
          <ol className="flex flex-col gap-1 text-sm">
            {r.top.map((row, i) => (
              <li key={`${row.username}-${i}`} className="flex justify-between rounded-lg px-2 py-1" style={{ background: i % 2 ? 'transparent' : 'var(--bg)' }}>
                <span>
                  <b>{i + 1}.</b> u/{row.username}
                </span>
                <b>{row.score}</b>
              </li>
            ))}
          </ol>
        )}
        {r.yourRank !== null && (
          <p className="text-center text-sm font-bold" style={{ color: 'var(--ink-soft)' }}>
            You’re #{r.yourRank} of {r.players} today
          </p>
        )}
      </div>
    </div>
  );
};
