import { signed } from '../../shared/game/balance';

export const ScorePill = ({ score, delta }: { score: number; delta: number | null }) => (
  <div className="flex items-center gap-1.5">
    {delta !== null && delta !== 0 && (
      <span
        className="anim-pop rounded-full px-2 text-sm font-extrabold "
        style={{ background: delta > 0 ? 'var(--pos)' : 'var(--neg)', color: 'var(--chip-ink)' }}
      >
        {signed(delta)}
      </span>
    )}
    <div
      className="flex min-w-[64px] flex-col items-center rounded-2xl px-3 py-1"
      style={{ background: 'var(--card)', border: '1.5px solid var(--line)' }}
      aria-live="polite"
    >
      <span className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--ink-soft)' }}>
        Score
      </span>
      <span key={score} className="anim-pop font-display text-2xl font-bold leading-none">
        {score}
      </span>
    </div>
  </div>
);
