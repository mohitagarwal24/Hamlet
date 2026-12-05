import type { Medal } from '../../shared/game/types';

/** Which notes each moment plays, as MIDI note numbers (60 = middle C). No audio here, so it is testable. */

/** C major pentatonic from C5 up: every pair sounds pleasant together, whatever the score. */
const GAIN_NOTES = [72, 74, 76, 79, 81, 84];

export const midiToHz = (note: number): number => 440 * 2 ** ((note - 69) / 12);

/** A placement: higher the more points it gains, a soft neutral note for 0, a falling pair for a loss. */
export const buildNotes = (delta: number): number[] => {
  if (delta < 0) return [60, 55];
  if (delta === 0) return [67];
  const note = GAIN_NOTES[Math.min(GAIN_NOTES.length - 1, Math.floor((delta - 1) / 2))] ?? 72;
  // Big gains get a quick rising fifth on top.
  return delta >= 6 ? [note, note + 7] : [note];
};

const FINISH_NOTES: Record<Medal, number[]> = {
  none: [72, 76, 79],
  bronze: [72, 76, 79, 84],
  silver: [72, 76, 79, 84, 88],
  gold: [72, 76, 79, 84, 88, 91],
  mayor: [72, 76, 79, 84, 88, 91, 96, 100],
};

/** The finished town: a rising bell run, longer for a better medal. Free build (no medal) gets the short one. */
export const finishNotes = (medal: Medal | null): number[] => FINISH_NOTES[medal ?? 'none'];

/** The chord the finishing run lands on, held underneath it (C major). */
export const FINISH_CHORD = [60, 64, 67, 72];

type PrefStorage = Pick<Storage, 'getItem' | 'setItem'>;

export const EFFECTS_KEY = 'hamlet:sound';
export const MUSIC_KEY = 'hamlet:music';

/** Sound effects and music are both on unless the player turned them off on this device. */
export const readPref = (storage: PrefStorage, key: string): boolean => {
  try {
    return storage.getItem(key) !== 'off';
  } catch {
    return true;
  }
};

export const writePref = (storage: PrefStorage, key: string, on: boolean): void => {
  try {
    storage.setItem(key, on ? 'on' : 'off');
  } catch {
    // storage unavailable: the choice lasts until the game is closed
  }
};
