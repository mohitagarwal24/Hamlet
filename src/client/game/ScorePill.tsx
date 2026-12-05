import { signed } from '../../shared/game/balance';

export const ScorePill = ({ score, delta }: { score: number; delta: number | null }) => (
  <div
    className="flex min-w-[54px] flex-col items-center rounded-2xl px-2 py-1 min-[400px]:min-w-[60px] min-[400px]:px-3"
    style={{ background: 'var(--card)', border: '1.5px solid var(--line)' }}
    aria-live="polite"
  >
    {/* The preview's change replaces the label, so the header never grows and the board never jumps. */}
    {delta !== null && delta !== 0 ? (
      <span
        className="anim-pop rounded-full px-1.5 text-[11px] font-extrabold leading-[15px]"
        style={{ background: delta > 0 ? 'var(--pos)' : 'var(--neg)', color: 'var(--chip-ink)' }}
      >
        {signed(delta)}
      </span>
    ) : (
      <span className="text-[10px] font-extrabold uppercase leading-[15px] tracking-wider" style={{ color: 'var(--ink-soft)' }}>
        Score
      </span>
    )}
    <span key={score} className="anim-pop font-display text-2xl font-bold leading-none">
      {score}
    </span>
  </div>
);
