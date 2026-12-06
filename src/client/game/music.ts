/**
 * The background tune, as notes (MIDI numbers) and beats; sound.ts turns them into audio.
 * A slow, cosy loop: four chords, two bars each, under a gentle melody that wanders the C major
 * pentatonic scale at random, so it never repeats exactly and never clashes with the chords.
 */

export type Voice = 'pad' | 'bass' | 'bell';
export type MusicEvent = { voice: Voice; note: number; beat: number; beats: number };

export const TEMPO_BPM = 72;
export const BEAT_SECONDS = 60 / TEMPO_BPM;
export const BEATS_PER_BAR = 4;
export const BAR_SECONDS = BEAT_SECONDS * BEATS_PER_BAR;

/** Cmaj7, Am7, Fmaj7, G6: each held for two bars, so the loop is eight bars long. */
const CHORDS: { root: number; pad: number[] }[] = [
  { root: 48, pad: [60, 64, 67, 71] },
  { root: 45, pad: [57, 60, 64, 67] },
  { root: 41, pad: [57, 60, 64, 65] },
  { root: 43, pad: [55, 59, 62, 64] },
];

export const MELODY_NOTES = [72, 74, 76, 79, 81, 84];
const STEPS = [-2, -1, -1, 0, 1, 1, 2];

export const chordFor = (bar: number) => CHORDS[Math.floor(bar / 2) % CHORDS.length] ?? { root: 48, pad: [60, 64, 67] };

/**
 * One bar of music. `melody` is where the tune is in MELODY_NOTES; the next bar carries on from the
 * returned position. `rand` returns numbers in [0, 1).
 */
export const barEvents = (bar: number, rand: () => number, melody: number): { events: MusicEvent[]; melody: number } => {
  const chord = chordFor(bar);
  const events: MusicEvent[] = [];
  // The chord swells once per chord (every two bars) and is held across both.
  if (bar % 2 === 0) for (const note of chord.pad) events.push({ voice: 'pad', note, beat: 0, beats: BEATS_PER_BAR * 2 });
  events.push({ voice: 'bass', note: chord.root, beat: 0, beats: 3 });

  // Mostly rests, so it stays in the background; every eighth bar is nearly silent, to breathe.
  const density = bar % 8 === 7 ? 0.1 : 0.3;
  let at = Math.max(0, Math.min(MELODY_NOTES.length - 1, melody));
  for (let slot = 0; slot < BEATS_PER_BAR * 2; slot++) {
    const chance = slot === 0 ? density + 0.25 : slot % 2 === 0 ? density + 0.1 : density;
    if (rand() >= chance) continue;
    const step = STEPS[Math.floor(rand() * STEPS.length)] ?? 0;
    at = Math.max(0, Math.min(MELODY_NOTES.length - 1, at + step));
    events.push({ voice: 'bell', note: MELODY_NOTES[at] ?? 72, beat: slot / 2, beats: 1.5 });
  }
  return { events, melody: at };
};
