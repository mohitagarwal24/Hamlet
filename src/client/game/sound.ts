import type { GameStateResponse } from '../../shared/api';
import { previewPlacement } from '../../shared/game/score';
import type { Medal } from '../../shared/game/types';
import { boardOf, currentTile } from './gameState';
import { buildNotes, finishNotes, midiToHz, readSoundOn, writeSoundOn } from './soundNotes';

/**
 * Soft, wooden sound effects, made in code with Web Audio (no sound files). On by default, kept quiet,
 * and remembered per device when turned off. Sound must never break the game, so every failure is silent.
 */

type Out = { ctx: AudioContext; out: GainNode };

let graph: Out | null = null;
let on: boolean | null = null;

const storage = (): Storage | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

export const isSoundOn = (): boolean => {
  if (on === null) {
    const s = storage();
    on = s ? readSoundOn(s) : true;
  }
  return on;
};

/** Created on the first sound, which always comes from a tap, so browsers allow it to play. */
const audio = (): Out | null => {
  if (!isSoundOn() || typeof AudioContext === 'undefined') return null;
  try {
    if (!graph) {
      const ctx = new AudioContext();
      const out = ctx.createGain();
      out.gain.value = 0.5;
      out.connect(ctx.destination);
      graph = { ctx, out };
    }
    if (graph.ctx.state === 'suspended') void graph.ctx.resume();
    return graph;
  } catch {
    return null;
  }
};

/** A mallet on wood: a sine plus a quieter overtone four times higher that fades fast, like a marimba bar. */
const PARTIALS = [
  { mult: 1, level: 1, decay: 1 },
  { mult: 4, level: 0.22, decay: 0.18 },
];

const mallet = (a: Out, note: number, at: number, peak: number, length: number) => {
  const freq = midiToHz(note);
  for (const p of PARTIALS) {
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    const end = at + length * p.decay;
    osc.type = 'sine';
    osc.frequency.value = freq * p.mult;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak * p.level, at + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain).connect(a.out);
    osc.start(at);
    osc.stop(end + 0.05);
  }
};

/** The low "tock" of a tile being set down: a short sine that drops in pitch. */
const knock = (a: Out, at: number) => {
  const osc = a.ctx.createOscillator();
  const gain = a.ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(190, at);
  osc.frequency.exponentialRampToValueAtTime(80, at + 0.09);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.32, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
  osc.connect(gain).connect(a.out);
  osc.start(at);
  osc.stop(at + 0.2);
};

const play = (fn: (a: Out, now: number) => void) => {
  const a = audio();
  if (!a) return;
  try {
    fn(a, a.ctx.currentTime + 0.01);
  } catch {
    // never let a sound problem interrupt the game
  }
};

/** Tapping an empty square to preview it: a light tick. */
export const playSelect = () => play((a, t) => mallet(a, 84, t, 0.07, 0.12));

/** Building a tile: a wooden knock, then notes that rise with the points it gains (a falling pair for a loss). */
export const playPlacement = (s: GameStateResponse, cell: number) =>
  play((a, t) => {
    const tile = currentTile(s);
    if (!tile) return;
    const { delta } = previewPlacement(boardOf(s), cell, tile, s.rule);
    knock(a, t);
    buildNotes(delta).forEach((note, i) => mallet(a, note, t + 0.05 + i * 0.07, delta < 0 ? 0.14 : 0.2, 0.55));
  });

/** The finished town: a rising arpeggio, longer for a better medal, with the last note left ringing. */
export const playFinish = (medal: Medal | null, delay = 0) =>
  play((a, t) => {
    const notes = finishNotes(medal);
    notes.forEach((note, i) => mallet(a, note, t + delay + i * 0.11, 0.18, i === notes.length - 1 ? 1.4 : 0.6));
  });

export const setSoundOn = (value: boolean) => {
  on = value;
  const s = storage();
  if (s) writeSoundOn(s, value);
  if (value) playSelect();
};
