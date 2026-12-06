import { useEffect, useState } from 'react';
import type { GameStateResponse, LeaderRow, ResultsResponse } from '../../shared/api';
import { api } from '../lib/api';
import { showToast } from '../lib/platform';
import { MiniBoard } from './MiniBoard';
import { leaderboardLabel, rankLine } from './resultsCopy';

type TopTownsProps = { s: GameStateResponse; results: ResultsResponse; onClose: () => void };

const Row = ({ row }: { row: LeaderRow }) => (
  <li
    className="flex items-center justify-between gap-2 rounded-lg px-2 py-1"
    style={row.you ? { background: 'var(--bg)', boxShadow: 'inset 0 0 0 2px var(--gold)' } : undefined}
  >
    <span className="min-w-0 truncate">
      <b className="inline-block w-7">{row.rank}.</b>u/{row.username}
      {row.you && (
        <b className="ml-1.5 text-xs" style={{ color: 'var(--gold-ink)' }}>
          you
        </b>
      )}
    </span>
    <b>{row.score}</b>
  </li>
);

export const TopTowns = ({ s, results: r, onClose }: TopTownsProps) => {
  const towns = [
    ...r.topTowns.map((t) => ({ name: `u/${t.username}`, score: t.score, placements: t.placements, mayor: false })),
    { name: 'The Mayor', score: r.mayorScore, placements: r.mayorPlacements, mayor: true },
  ];
  const [full, setFull] = useState<{ rows: LeaderRow[]; more: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const rows = full?.rows ?? r.top;
  const hidden = full ? full.more : r.players - r.top.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const showAll = async () => {
    setLoading(true);
    try {
      const res = await api.leaderboard();
      setFull({ rows: res.rows, more: res.more });
    } catch {
      showToast('Couldn’t load the leaderboard. Try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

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
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold">Today’s finest hamlets</h2>
            <p className="text-xs" style={{ color: 'var(--ink-soft)' }}>
              The three best towns built on today’s plot, and the Mayor’s.
            </p>
          </div>
          <button type="button" className="btn-quiet shrink-0 px-4" onClick={onClose}>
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

        {rows.length > 0 && (
          <section className="flex flex-col gap-1.5" aria-label="Leaderboard">
            <div className="flex items-baseline gap-1.5">
              <h3 className="font-display text-base font-bold">Leaderboard</h3>
              <span className="text-xs font-bold" style={{ color: 'var(--ink-soft)' }}>
                · {leaderboardLabel(rows.length, r.players, hidden)}
              </span>
            </div>
            <ol className="flex flex-col gap-1 text-sm">
              {rows.map((row, i) => (
                <Row key={`${row.username}-${i}`} row={row} />
              ))}
            </ol>
            {!full && hidden > 0 && (
              <button type="button" className="btn-quiet w-full" disabled={loading} onClick={() => void showAll()}>
                {loading ? 'Loading…' : `See all ${r.players} players`}
              </button>
            )}
            {full && full.more > 0 && (
              <p className="text-center text-xs" style={{ color: 'var(--ink-soft)' }}>
                …and {full.more} more
              </p>
            )}
          </section>
        )}
        {r.yourRank !== null && (
          <p className="text-center text-sm font-bold" style={{ color: 'var(--ink-soft)' }}>
            {rankLine(r.yourRank, r.players, rows)}
          </p>
        )}
      </div>
    </div>
  );
};
