import { useEffect, useState } from 'react';
import { coachStep } from './resultsCopy';

const KEY = 'hamlet:coach:v1';

const readDone = (): boolean => {
  try {
    return localStorage.getItem(KEY) === 'done';
  } catch {
    return false;
  }
};

const COPY = {
  tap: 'This is your next tile. Tap any square to preview its points.',
  confirm: 'Tap the same square again (or Build) to place it. No undo!',
};

export const CoachMarks = ({ selected, placed }: { selected: boolean; placed: number }) => {
  const [done] = useState(readDone);
  useEffect(() => {
    if (placed === 0 || done) return;
    try {
      localStorage.setItem(KEY, 'done');
    } catch {
      // storage unavailable: guidance simply shows again next time
    }
  }, [placed, done]);
  const step = coachStep({ done, selected, placed });
  if (!step) return null;
  return (
    <div className="anim-pop relative self-start rounded-2xl px-3 py-2 text-sm font-bold" style={{ background: 'var(--ink)', color: 'var(--bg)' }} role="status">
      {COPY[step]}
      <span
        aria-hidden="true"
        className="absolute -bottom-[6px] left-8 h-3 w-3 rotate-45"
        style={{ background: 'var(--ink)' }}
      />
    </div>
  );
};
