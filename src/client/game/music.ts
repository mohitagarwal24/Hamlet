/**
 * The background tunes, as notes (MIDI numbers) and beats; sound.ts turns them into audio.
 * There are two, and sound.ts picks one:
 * - MEADOW: a slow loop of four chords under a melody that wanders the C major pentatonic at random.
 * - GALLIARD: an original Renaissance-style dance in D Dorian for lute, recorder and tabor.
 */

export type Voice = 'pad' | 'bass' | 'bell' | 'lute' | 'recorder' | 'tabor';
export type MusicEvent = { voice: Voice; note: number; beat: number; beats: number };

export type Tune = {
  beatSeconds: number;
  beatsPerBar: number;
  /** One bar of music. `state` carries what continues from bar to bar; `rand` returns [0, 1). */
  bar: (index: number, rand: () => number, state: number) => { events: MusicEvent[]; state: number };
  /** Echo time in beats and the brightest frequency let through, to suit the instruments. */
  echoBeats: number;
  brightness: number;
};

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

export const MEADOW: Tune = {
  beatSeconds: BEAT_SECONDS,
  beatsPerBar: BEATS_PER_BAR,
  bar: (index, rand, state) => {
    const r = barEvents(index, rand, state);
    return { events: r.events, state: r.melody };
  },
  echoBeats: 0.75,
  brightness: 2200,
};

// ---- GALLIARD: an original tune in the style of a Renaissance dance (3/4, D Dorian) ----

type Chord = { bass: number; tones: number[] };
const Dm: Chord = { bass: 50, tones: [57, 62, 65] };
const C: Chord = { bass: 48, tones: [55, 60, 64] };
const Am: Chord = { bass: 45, tones: [57, 60, 64] };
const F: Chord = { bass: 53, tones: [57, 60, 65] };
const A: Chord = { bass: 45, tones: [57, 61, 64] };
const G: Chord = { bass: 43, tones: [55, 59, 62] };

/** Sixteen bars in two halves (A, then B), one chord per bar. */
export const GALLIARD_CHORDS: Chord[] = [Dm, C, Dm, Am, F, C, Dm, A, F, C, Dm, A, Dm, G, A, Dm];

/** The recorder's tune: [note, beats] per bar, three beats each. */
export const GALLIARD_MELODY: [number, number][][] = [
  [[74, 2], [77, 1]],
  [[76, 1.5], [74, 0.5], [72, 1]],
  [[74, 1], [69, 1], [74, 1]],
  [[76, 3]],
  [[77, 2], [81, 1]],
  [[79, 1.5], [77, 0.5], [76, 1]],
  [[77, 1], [76, 1], [74, 1]],
  [[73, 2], [69, 1]],
  [[81, 2], [79, 1]],
  [[79, 1], [76, 1], [72, 1]],
  [[77, 1.5], [76, 0.5], [74, 1]],
  [[76, 2], [73, 1]],
  [[74, 1], [77, 1], [81, 1]],
  [[83, 2], [79, 1]],
  [[81, 1], [76, 1], [73, 1]],
  [[74, 3]],
];

/**
 * The recorder sits out the first two bars (the lute sets the scene) and the first half of every
 * other round, so the tune comes and goes instead of playing non-stop.
 */
export const recorderPlays = (index: number): boolean => {
  const round = Math.floor(index / GALLIARD_CHORDS.length);
  const bar = index % GALLIARD_CHORDS.length;
  if (round === 0) return bar >= 2;
  return round % 2 === 0 || bar >= GALLIARD_CHORDS.length / 2;
};

export const GALLIARD: Tune = {
  beatSeconds: 60 / 84,
  beatsPerBar: 3,
  bar: (index, _rand, state) => {
    const bar = index % GALLIARD_CHORDS.length;
    const chord = GALLIARD_CHORDS[bar] ?? Dm;
    const [low, mid, high] = chord.tones;
    // Lute: the bass, then the chord broken into flowing eighth notes, as a lute player would.
    const events: MusicEvent[] = [{ voice: 'lute', note: chord.bass, beat: 0, beats: 2.5 }];
    [low, mid, high, mid, low].forEach((note, i) => {
      if (note !== undefined) events.push({ voice: 'lute', note, beat: 0.5 + i * 0.5, beats: 1.5 });
    });
    events.push({ voice: 'tabor', note: 0, beat: 0, beats: 0.5 });
    if (recorderPlays(index)) {
      let beat = 0;
      for (const [note, beats] of GALLIARD_MELODY[bar] ?? []) {
        events.push({ voice: 'recorder', note, beat, beats });
        beat += beats;
      }
    }
    return { events, state };
  },
  echoBeats: 0.5,
  brightness: 3200,
};
