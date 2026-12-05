import { useEffect, useState } from 'react';
import { effectsOn, musicOn, setEffectsOn, setMusicOn } from './sound';

const SpeakerIcon = ({ on }: { on: boolean }) => (
  <svg width={16} height={16} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3.5 9.2h3.8L12 5.4v13.2l-4.7-3.8H3.5z" fill="var(--ink-soft)" />
    {on ? (
      <path d="M15.2 9a4.2 4.2 0 0 1 0 6M17.8 6.6a7.6 7.6 0 0 1 0 10.8" fill="none" stroke="var(--ink-soft)" strokeWidth="2.2" strokeLinecap="round" />
    ) : (
      <path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" stroke="var(--ink-soft)" strokeWidth="2.2" strokeLinecap="round" />
    )}
  </svg>
);

const SwitchRow = ({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-2 text-left font-bold"
    onClick={() => onChange(!on)}
  >
    <span>{label}</span>
    <span
      className="min-w-[44px] rounded-full px-2.5 py-1 text-center text-xs font-extrabold"
      style={on ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : { border: '1.5px solid var(--line)', color: 'var(--ink-soft)' }}
    >
      {on ? 'On' : 'Off'}
    </span>
  </button>
);

/** Speaker under the title: opens switches for sound effects and music, each remembered on this device. */
export const SoundButton = () => {
  const [open, setOpen] = useState(false);
  const [fx, setFx] = useState(effectsOn);
  const [tune, setTune] = useState(musicOn);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="relative">
      {/* Tapping anywhere else only closes the menu; it never reaches the board underneath. */}
      {open && <div className="fixed inset-0 z-20" aria-hidden="true" onClick={() => setOpen(false)} />}
      <button
        type="button"
        aria-label="Sound and music"
        aria-expanded={open}
        className="relative z-30 grid h-7 w-7 place-items-center rounded-full"
        style={{ background: 'var(--card)', border: '1.5px solid var(--line)' }}
        onClick={() => setOpen((o) => !o)}
      >
        <SpeakerIcon on={fx || tune} />
      </button>
      {open && (
        <div className="card anim-pop absolute left-0 top-[34px] z-30 flex w-[200px] flex-col p-1.5 text-sm" role="dialog" aria-label="Sound and music">
          <SwitchRow
            label="Sound effects"
            on={fx}
            onChange={(on) => {
              setEffectsOn(on);
              setFx(on);
            }}
          />
          <SwitchRow
            label="Music"
            on={tune}
            onChange={(on) => {
              setMusicOn(on);
              setTune(on);
            }}
          />
        </div>
      )}
    </div>
  );
};
