import { useEffect, useState } from 'react';
import { RULES } from '../../shared/game/rulesOfDay';
import type { RuleId } from '../../shared/game/types';

export const SunIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="5" fill="var(--gold)" />
    <g stroke="var(--gold)" strokeWidth="2.2" strokeLinecap="round">
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
    </g>
  </svg>
);

export const InfoIcon = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="none" stroke="var(--ink-soft)" strokeWidth="2" />
    <path d="M12 11v6" stroke="var(--ink-soft)" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="12" cy="7.5" r="1.4" fill="var(--ink-soft)" />
  </svg>
);

export const RuleChip = ({ rule }: { rule: RuleId }) => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <div className="relative max-w-full">
      {/* Tapping anywhere else only closes the popover; it never reaches the board underneath. */}
      {open && <div className="fixed inset-0 z-20" aria-hidden="true" onClick={() => setOpen(false)} />}
      <button
        type="button"
        className="relative z-30 flex min-h-[36px] max-w-full items-center gap-1 overflow-hidden whitespace-nowrap rounded-full px-2 text-[13px] font-bold min-[400px]:gap-1.5 min-[400px]:px-3 min-[400px]:text-sm"
        style={{ background: 'var(--card)', border: '1.5px solid var(--line)' }}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {/* Very narrow phones (under 360px) drop the sun, and a long name ends in … rather than pushing the score off-screen. */}
        <span className="hidden shrink-0 min-[360px]:inline-flex">
          <SunIcon />
        </span>
        <span className="min-w-0 truncate">{RULES[rule].name}</span>
        {/* Narrow phones: the "?" beside the score covers this, and the name must stay on one line. */}
        <span className="hidden min-[400px]:inline-flex">
          <InfoIcon />
        </span>
      </button>
      {open && (
        <div
          className="card anim-pop absolute left-1/2 top-[44px] z-30 w-[240px] -translate-x-1/2 p-3 text-sm"
          role="dialog"
          aria-label="Rule of the day"
        >
          <p className="font-display text-base font-bold">Rule of the day</p>
          <p className="mt-1">{RULES[rule].description}</p>
          <p className="mt-2 text-xs" style={{ color: 'var(--ink-soft)' }}>
            A new rule every day. Same plot and tiles for everyone.
          </p>
        </div>
      )}
    </div>
  );
};
