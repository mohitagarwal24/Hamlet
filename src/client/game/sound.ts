import type { GameStateResponse } from '../../shared/api';
import { previewPlacement } from '../../shared/game/score';
import type { Medal } from '../../shared/game/types';
import { boardOf, currentTile } from './gameState';
import { GALLIARD } from './music';
import type { MusicEvent, Tune } from './music';
import { EFFECTS_KEY, FINISH_CHORD, MUSIC_KEY, buildNotes, finishNotes, midiToHz, readPref, writePref } from './soundNotes';

/**
 * Sound effects and background music, made in code with Web Audio (no sound files). Both are on by
 * default, kept quiet, and remembered per device when turned off. Music tries to start as the game
 * opens; where the browser forbids sound before a tap, it starts on the first one. Sound must never
 * break the game, so every failure is silent.
 */

type Graph = { ctx: AudioContext; out: GainNode };

let graph: Graph | null = null;
let effects: boolean | null = null;
let music: boolean | null = null;

const storage = (): Storage | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

const readFrom = (key: string): boolean => {
  const s = storage();
  return s ? readPref(s, key) : true;
};

export const effectsOn = (): boolean => (effects ??= readFrom(EFFECTS_KEY));
export const musicOn = (): boolean => (music ??= readFrom(MUSIC_KEY));

/** Created on the first sound, which always follows a tap, so browsers allow it to play. */
const ensureGraph = (): Graph | null => {
  if (typeof AudioContext === 'undefined') return null;
  try {
    if (!graph) {
      const ctx = new AudioContext();
      const out = ctx.createGain();
      out.gain.value = 0.5;
      out.connect(ctx.destination);
      graph = { ctx, out };
    }
    // 'suspended' before the first tap, or Safari's 'interrupted' after a call or app switch.
    if (graph.ctx.state !== 'running' && graph.ctx.state !== 'closed') void graph.ctx.resume();
    return graph;
  } catch {
    return null;
  }
};

type Overtone = { mult: number; level: number; decay: number };

/** A mallet on wood: a sine plus a quieter overtone four times higher that fades fast, like a marimba bar. */
const WOOD: Overtone[] = [
  { mult: 1, level: 1, decay: 1 },
  { mult: 4, level: 0.22, decay: 0.18 },
];

/** A small bell: overtones that aren't whole multiples, which is what makes it sound like a chime. */
const BELL: Overtone[] = [
  { mult: 1, level: 1, decay: 1 },
  { mult: 2.76, level: 0.4, decay: 0.55 },
  { mult: 5.4, level: 0.18, decay: 0.3 },
];

const strike = (ctx: AudioContext, dest: AudioNode, partials: Overtone[], note: number, at: number, peak: number, length: number) => {
  const freq = midiToHz(note);
  for (const p of partials) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const end = at + length * p.decay;
    osc.type = 'sine';
    osc.frequency.value = freq * p.mult;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak * p.level, at + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain).connect(dest);
    osc.start(at);
    osc.stop(end + 0.05);
  }
};

/** A soft held note that swells in and fades out: the chord under the finishing run and the music. */
const swell = (ctx: AudioContext, dest: AudioNode, note: number, at: number, peak: number, hold: number, fadeIn: number) => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const end = at + hold;
  osc.type = 'triangle';
  osc.frequency.value = midiToHz(note);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(peak, at + fadeIn);
  gain.gain.setValueAtTime(peak, Math.max(at + fadeIn, end - 0.8));
  gain.gain.exponentialRampToValueAtTime(0.0001, end + 0.8);
  osc.connect(gain).connect(dest);
  osc.start(at);
  osc.stop(end + 0.9);
};

/** The low "tock" of a tile being set down: a short sine that drops in pitch. */
const knock = (g: Graph, at: number) => {
  const osc = g.ctx.createOscillator();
  const gain = g.ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(190, at);
  osc.frequency.exponentialRampToValueAtTime(80, at + 0.09);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.32, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
  osc.connect(gain).connect(g.out);
  osc.start(at);
  osc.stop(at + 0.2);
};

const effect = (fn: (g: Graph, now: number) => void) => {
  if (!effectsOn()) return;
  const g = ensureGraph();
  if (!g) return;
  try {
    fn(g, g.ctx.currentTime + 0.01);
  } catch {
    // never let a sound problem interrupt the game
  }
};

/** Tapping an empty square to preview it: a light tick. */
export const playSelect = () => effect((g, t) => strike(g.ctx, g.out, WOOD, 84, t, 0.07, 0.12));

/** Building a tile: a wooden knock, then notes that rise with the points it gains (a falling pair for a loss). */
export const playPlacement = (s: GameStateResponse, cell: number) =>
  effect((g, t) => {
    const tile = currentTile(s);
    if (!tile) return;
    const { delta } = previewPlacement(boardOf(s), cell, tile, s.rule);
    knock(g, t);
    buildNotes(delta).forEach((note, i) => strike(g.ctx, g.out, WOOD, note, t + 0.05 + i * 0.07, delta < 0 ? 0.14 : 0.2, 0.55));
  });

/**
 * The finished town: a rising run of bells, longer for a better medal, landing on a held chord.
 * It sounds unlike a build on purpose, and `delay` keeps it clear of the last tile's own sound.
 */
export const playFinish = (medal: Medal | null, delay = 0) =>
  effect((g, t) => {
    const start = t + delay;
    const notes = finishNotes(medal);
    notes.forEach((note, i) => strike(g.ctx, g.out, BELL, note, start + i * 0.1, 0.24, i === notes.length - 1 ? 2 : 0.9));
    const land = start + (notes.length - 1) * 0.1;
    for (const note of FINISH_CHORD) swell(g.ctx, g.out, note, land, 0.05, 1.2, 0.08);
  });

export const setEffectsOn = (on: boolean) => {
  effects = on;
  const s = storage();
  if (s) writePref(s, EFFECTS_KEY, on);
  if (on) playSelect();
};

// ---- Background music ----

/** The tune that plays. MEADOW (in music.ts) is the earlier, marimba one. */
const TUNE: Tune = GALLIARD;
const BAR_SECONDS = TUNE.beatSeconds * TUNE.beatsPerBar;

/** A plucked string: a bright sawtooth whose tone darkens as it fades, like a lute. */
const pluck = (ctx: AudioContext, dest: AudioNode, note: number, at: number, peak: number, length: number) => {
  const osc = ctx.createOscillator();
  const tone = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const ring = Math.min(length, 1.8);
  osc.type = 'sawtooth';
  osc.frequency.value = midiToHz(note);
  tone.type = 'lowpass';
  tone.frequency.setValueAtTime(2600, at);
  tone.frequency.exponentialRampToValueAtTime(380, at + 0.35);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + ring);
  osc.connect(tone).connect(gain).connect(dest);
  osc.start(at);
  osc.stop(at + ring + 0.05);
};

/** A recorder: a soft, breathy tone that swells in, with a gentle vibrato once the note settles. */
const blow = (ctx: AudioContext, dest: AudioNode, note: number, at: number, peak: number, length: number) => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  const freq = midiToHz(note);
  const end = at + length;
  osc.type = 'triangle';
  osc.frequency.value = freq;
  lfo.frequency.value = 5;
  depth.gain.setValueAtTime(0, at);
  depth.gain.linearRampToValueAtTime(freq * 0.005, at + Math.min(0.35, length));
  lfo.connect(depth).connect(osc.frequency);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(peak, at + 0.05);
  gain.gain.setValueAtTime(peak, Math.max(at + 0.05, end - 0.08));
  gain.gain.linearRampToValueAtTime(0.0001, end);
  osc.connect(gain).connect(dest);
  osc.start(at);
  lfo.start(at);
  osc.stop(end + 0.02);
  lfo.stop(end + 0.02);
};

let noise: AudioBuffer | null = null;

/** A tabor: a soft, low drum tap (a burst of filtered noise over a short thump). */
const tap = (ctx: AudioContext, dest: AudioNode, at: number) => {
  if (!noise || noise.sampleRate !== ctx.sampleRate) {
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.3), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 170;
  band.Q.value = 1.4;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.5, at + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
  src.connect(band).connect(gain).connect(dest);
  src.start(at);
  src.stop(at + 0.25);

  const thump = ctx.createOscillator();
  const body = ctx.createGain();
  thump.frequency.setValueAtTime(120, at);
  thump.frequency.exponentialRampToValueAtTime(60, at + 0.12);
  body.gain.setValueAtTime(0.0001, at);
  body.gain.exponentialRampToValueAtTime(0.06, at + 0.004);
  body.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
  thump.connect(body).connect(dest);
  thump.start(at);
  thump.stop(at + 0.2);
};

type Player = { bus: GainNode; chain: AudioNode[]; timer: ReturnType<typeof setInterval>; nextBar: number; bar: number; state: number };

let player: Player | null = null;

/** How loud the music sits under the effects. */
const MUSIC_LEVEL = 0.5;

const playEvent = (g: Graph, dest: AudioNode, e: MusicEvent, at: number) => {
  const length = e.beats * TUNE.beatSeconds;
  // A little looseness in time and touch, as a player would have.
  const feel = 0.85 + Math.random() * 0.3;
  switch (e.voice) {
    case 'pad':
      return swell(g.ctx, dest, e.note, at, 0.03, length, 1.2);
    case 'bass':
      return strike(g.ctx, dest, WOOD, e.note, at, 0.12, length);
    case 'bell':
      return strike(g.ctx, dest, WOOD, e.note, at, 0.07, length);
    case 'lute':
      return pluck(g.ctx, dest, e.note, at + Math.random() * 0.012, (e.beat === 0 ? 0.075 : 0.05) * feel, length);
    case 'recorder':
      return blow(g.ctx, dest, e.note, at, 0.065, length);
    case 'tabor':
      return tap(g.ctx, dest, at);
  }
};

/** Schedules whole bars a little ahead of time, so the timing stays steady even if the page is busy. */
const fill = (g: Graph, p: Player) => {
  const now = g.ctx.currentTime;
  if (p.nextBar < now) p.nextBar = now + 0.05;
  while (p.nextBar < now + 0.8) {
    const { events, state } = TUNE.bar(p.bar, Math.random, p.state);
    for (const e of events) playEvent(g, p.bus, e, p.nextBar + e.beat * TUNE.beatSeconds);
    p.state = state;
    p.bar += 1;
    p.nextBar += BAR_SECONDS;
  }
};

export const startMusic = () => {
  if (player || !musicOn()) return;
  const g = ensureGraph();
  if (!g) return;
  try {
    const { ctx } = g;
    const bus = ctx.createGain();
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = TUNE.brightness;
    // A soft echo gives the instruments some room.
    const echo = ctx.createDelay(1);
    echo.delayTime.value = TUNE.beatSeconds * TUNE.echoBeats;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.22;
    const wet = ctx.createGain();
    wet.gain.value = 0.18;
    bus.connect(tone);
    tone.connect(g.out);
    tone.connect(echo);
    echo.connect(feedback);
    feedback.connect(echo);
    echo.connect(wet);
    wet.connect(g.out);

    const now = ctx.currentTime;
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(MUSIC_LEVEL, now + 2);
    const p: Player = { bus, chain: [tone, echo, feedback, wet], timer: setInterval(() => fill(g, p), 250), nextBar: now + 0.1, bar: 0, state: 2 };
    player = p;
    fill(g, p);
  } catch {
    player = null;
  }
};

export const stopMusic = () => {
  const p = player;
  player = null;
  if (!p) return;
  clearInterval(p.timer);
  try {
    if (graph) {
      const t = graph.ctx.currentTime;
      p.bus.gain.cancelScheduledValues(t);
      p.bus.gain.setValueAtTime(Math.max(0.0001, p.bus.gain.value), t);
      p.bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    }
  } catch {
    // fall through to disconnecting
  }
  setTimeout(() => {
    for (const node of [p.bus, ...p.chain]) {
      try {
        node.disconnect();
      } catch {
        // already disconnected
      }
    }
  }, 700);
};

export const setMusicOn = (on: boolean) => {
  music = on;
  const s = storage();
  if (s) writePref(s, MUSIC_KEY, on);
  if (on) startMusic();
  else stopMusic();
};

let armed = false;

const WAKE_EVENTS = ['pointerup', 'touchend', 'click', 'keydown'];

/**
 * Starts the music as the game opens. Where the browser forbids sound before a tap (most desktop
 * browsers, iPhones), it waits silently and starts on the first tap or key press instead. It pauses
 * while the game is hidden (app in the background, tab switched) and picks up when it comes back.
 */
export const armMusic = () => {
  if (armed || typeof window === 'undefined') return;
  armed = true;
  if (musicOn()) startMusic();
  const wake = () => {
    if (musicOn()) {
      startMusic();
      ensureGraph();
    }
    if (!musicOn() || graph?.ctx.state === 'running') {
      for (const type of WAKE_EVENTS) window.removeEventListener(type, wake, true);
    }
  };
  for (const type of WAKE_EVENTS) window.addEventListener(type, wake, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopMusic();
    else if (graph && musicOn()) startMusic();
  });
};
