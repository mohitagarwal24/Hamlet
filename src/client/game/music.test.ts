import { describe, expect, it } from 'vitest';
import { BEATS_PER_BAR, GALLIARD, GALLIARD_CHORDS, GALLIARD_MELODY, MELODY_NOTES, barEvents, chordFor, recorderPlays } from './music';

/** A repeatable stand-in for Math.random. */
const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};

describe('barEvents', () => {
  it('keeps the melody on the pentatonic scale and inside the bar, over many bars', () => {
    const rand = seeded(7);
    let melody = 2;
    let bells = 0;
    for (let bar = 0; bar < 64; bar++) {
      const r = barEvents(bar, rand, melody);
      for (const e of r.events) {
        expect(e.beat).toBeGreaterThanOrEqual(0);
        expect(e.beat).toBeLessThan(BEATS_PER_BAR);
        if (e.voice === 'bell') {
          bells++;
          expect(MELODY_NOTES).toContain(e.note);
        }
      }
      expect(r.melody).toBeGreaterThanOrEqual(0);
      expect(r.melody).toBeLessThan(MELODY_NOTES.length);
      melody = r.melody;
    }
    // Some tune, but mostly rests: well under half of the 8 slots per bar.
    expect(bells).toBeGreaterThan(30);
    expect(bells).toBeLessThan(64 * 4);
  });

  it('swells the chord every two bars and plays a bass note every bar', () => {
    const even = barEvents(4, seeded(1), 2).events;
    const odd = barEvents(5, seeded(1), 2).events;
    expect(even.filter((e) => e.voice === 'pad').length).toBeGreaterThan(0);
    expect(odd.filter((e) => e.voice === 'pad')).toHaveLength(0);
    expect(even.filter((e) => e.voice === 'bass')).toHaveLength(1);
    expect(odd.filter((e) => e.voice === 'bass')).toHaveLength(1);
  });

  it('rests completely when the dice say so', () => {
    const r = barEvents(0, () => 0.999, 3);
    expect(r.events.filter((e) => e.voice === 'bell')).toHaveLength(0);
    expect(r.melody).toBe(3);
  });

  it('loops its four chords every eight bars', () => {
    expect(chordFor(0)).toEqual(chordFor(8));
    expect(chordFor(0)).toEqual(chordFor(1));
    expect(chordFor(0)).not.toEqual(chordFor(2));
  });
});

describe('GALLIARD', () => {
  /** D Dorian (D E F G A B C) plus the C sharp a Renaissance cadence borrows. */
  const MODE = new Set([2, 4, 5, 7, 9, 11, 0, 1]);

  it('has a three-beat tune for every one of its sixteen bars, all in the mode', () => {
    expect(GALLIARD_CHORDS).toHaveLength(16);
    expect(GALLIARD_MELODY).toHaveLength(16);
    for (const bar of GALLIARD_MELODY) {
      expect(bar.reduce((sum, [, beats]) => sum + beats, 0)).toBe(GALLIARD.beatsPerBar);
      for (const [note] of bar) expect(MODE.has(note % 12)).toBe(true);
    }
  });

  it('plays the lute and tabor in every bar, inside the bar', () => {
    for (let i = 0; i < 48; i++) {
      const { events } = GALLIARD.bar(i, Math.random, 0);
      expect(events.some((e) => e.voice === 'lute' && e.beat === 0)).toBe(true);
      expect(events.filter((e) => e.voice === 'tabor')).toHaveLength(1);
      for (const e of events) {
        expect(e.beat).toBeGreaterThanOrEqual(0);
        expect(e.beat).toBeLessThan(GALLIARD.beatsPerBar);
      }
    }
  });

  it('brings the recorder in after a two-bar lute intro, and rests it for half of every other round', () => {
    expect([0, 1].map(recorderPlays)).toEqual([false, false]);
    expect(recorderPlays(2)).toBe(true);
    expect(recorderPlays(16)).toBe(false);
    expect(recorderPlays(24)).toBe(true);
    expect(recorderPlays(32)).toBe(true);
    const tune = (i: number) => GALLIARD.bar(i, Math.random, 0).events.filter((e) => e.voice === 'recorder');
    expect(tune(1)).toHaveLength(0);
    expect(tune(2).length).toBeGreaterThan(0);
  });
});
