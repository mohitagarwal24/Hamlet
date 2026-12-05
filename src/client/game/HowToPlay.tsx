import { useEffect, useState } from 'react';
import type { RuleId } from '../../shared/game/types';
import { howToPlay } from './howToPlay';
import { isSoundOn, setSoundOn } from './sound';
import { SunIcon } from './RuleChip';
import { TileArt } from './TileArt';

export const HelpIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="none" stroke="var(--ink-soft)" strokeWidth="2" />
    <path d="M9.4 9.3a2.7 2.7 0 1 1 3.7 2.5c-.7.3-1.1.9-1.1 1.6v.6" fill="none" stroke="var(--ink-soft)" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="12" cy="17.4" r="1.3" fill="var(--ink-soft)" />
  </svg>
);

const SpeakerIcon = ({ on }: { on: boolean }) => (
  <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3.5 9.2h3.8L12 5.4v13.2l-4.7-3.8H3.5z" fill="var(--ink-soft)" />
    {on ? (
      <path d="M15.2 9a4.2 4.2 0 0 1 0 6M17.8 6.6a7.6 7.6 0 0 1 0 10.8" fill="none" stroke="var(--ink-soft)" strokeWidth="2" strokeLinecap="round" />
    ) : (
      <path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" stroke="var(--ink-soft)" strokeWidth="2" strokeLinecap="round" />
    )}
  </svg>
);

/** Sound on/off, remembered on this device. Lives here because the header has no room on phones. */
const SoundToggle = () => {
  const [on, setOn] = useState(isSoundOn);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Sound"
      title={on ? 'Sound on' : 'Sound off'}
      className="btn-quiet grid w-11 shrink-0 place-items-center"
      onClick={() => {
        setSoundOn(!on);
        setOn(!on);
      }}
    >
      <SpeakerIcon on={on} />
    </button>
  );
};

const HowToPlaySheet = ({ rule, onClose }: { rule: RuleId; onClose: () => void }) => {
  const help = howToPlay(rule);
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
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card anim-slide-up flex max-h-[92dvh] w-full max-w-[460px] flex-col gap-3 overflow-y-auto p-4" role="dialog" aria-modal="true" aria-label="How to play">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">How to play</h2>
          <div className="flex gap-2">
            <SoundToggle />
            <button type="button" className="btn-quiet px-4" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <ol className="flex flex-col gap-1 text-sm">
          {help.steps.map((step, i) => (
            <li key={step} className="flex gap-2">
              <b className="w-4 shrink-0 text-right" style={{ color: 'var(--gold-ink)' }}>
                {i + 1}
              </b>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <ul className="flex flex-col gap-1.5" aria-label="Tiles">
          {help.tiles.map((t) => (
            <li key={t.kind} className="flex items-center gap-2.5 text-sm leading-snug">
              <span className="h-8 w-8 shrink-0">
                <TileArt kind={t.kind} />
              </span>
              <span>
                <b>{t.name}</b> <span style={{ color: 'var(--ink-soft)' }}>{t.rule}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="flex gap-2 rounded-xl p-2.5 text-sm" style={{ background: 'var(--bg)' }}>
          <span className="mt-0.5 shrink-0">
            <SunIcon />
          </span>
          <span>
            <b>Today: {help.rule.name}.</b> {help.rule.description}
          </span>
        </div>

        <p className="text-xs leading-snug" style={{ color: 'var(--ink-soft)' }}>
          <b>Medals:</b> {help.medals}
        </p>
        <p className="text-xs font-bold leading-snug">{help.noSpoilers}</p>
      </div>
    </div>
  );
};

/** "?" beside the score: the rules in a short sheet, any time during play. */
export const HowToPlayButton = ({ rule }: { rule: RuleId }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label="How to play"
        className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
        style={{ background: 'var(--card)', border: '1.5px solid var(--line)' }}
        onClick={() => setOpen(true)}
      >
        <HelpIcon />
      </button>
      {open && <HowToPlaySheet rule={rule} onClose={() => setOpen(false)} />}
    </>
  );
};
