// In-memory stand-in for the Hamlet server, for the local preview only.
// DEV_FAKE_SCORES fakes a community; it exists only here and never ships.
import type { GameStateResponse, LeaderRow, ResultsResponse, SplashResponse } from '../../shared/api';
import type { HamletApi } from '../lib/httpApi';
import { applyPlacements, isBuildable } from '../../shared/game/board';
import { dayNumberFor, nextDayStartsAt } from '../../shared/days';
import { generatePuzzle } from '../../shared/game/generate';
import { greedyPlay, solveMayor } from '../../shared/game/mayor';
import { medalFor } from '../../shared/game/medals';
import { mulberry32 } from '../../shared/game/rng';
import { scoreBoard } from '../../shared/game/score';
import type { Medal } from '../../shared/game/types';

const params = new URLSearchParams(window.location.search);
const loggedIn = params.get('loggedOut') !== '1';
const day = Number(params.get('day') ?? dayNumberFor(new Date()));
const puzzle = generatePuzzle(day);
const mayor = solveMayor(puzzle);
const storageKey = `hamlet:mock:${day}`;

if (params.get('reset') === '1') localStorage.removeItem(storageKey);

const loadPlacements = (): number[] => {
  if (params.get('finished') === '1') return greedyPlay(puzzle).placements;
  const raw = localStorage.getItem(storageKey);
  const parsed: unknown = raw ? JSON.parse(raw) : [];
  return Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === 'number') : [];
};
let placements = loadPlacements();

const rng = mulberry32(day * 7919);
// ?alone=1 previews a day where nobody else has played yet; ?players=N sets how many did (default 40).
export const DEV_FAKE_SCORES: number[] = Array.from({ length: params.get('alone') === '1' ? 0 : Number(params.get('players') ?? 40) }, () =>
  Math.round(mayor.score * (0.4 + rng() * 0.55))
);
const fakeTown = greedyPlay(puzzle).placements;
// ?medal=gold (none, bronze, silver, gold, mayor) previews the splash badge for any medal.
const MEDALS: Medal[] = ['none', 'bronze', 'silver', 'gold', 'mayor'];
const splashMedal = MEDALS.find((m) => m === params.get('medal'));

const delay = <T>(value: T): Promise<T> => new Promise((r) => setTimeout(() => r(value), 120));
const finished = () => placements.length === puzzle.tiles.length;
const currentScore = () => scoreBoard(applyPlacements(puzzle, placements), puzzle.rule).total;

const state = (): GameStateResponse => ({
  day,
  isToday: true,
  loggedIn,
  username: loggedIn ? 'preview_villager' : null,
  terrain: puzzle.terrain,
  rule: puzzle.rule,
  totalTiles: puzzle.tiles.length,
  placements: loggedIn ? placements : [],
  revealed:
    !loggedIn || finished() ? puzzle.tiles : puzzle.tiles.slice(0, Math.min(placements.length + 3, puzzle.tiles.length)),
  score: loggedIn ? currentScore() : 0,
  finished: loggedIn && finished(),
  streak: loggedIn ? 4 : 0,
  playersToday: DEV_FAKE_SCORES.length,
});

let shared = params.get('shared') === '1';

/** Everyone, best first, with shared ranks for ties (1, 2, 2, 4), like the server. */
const board = (score: number, yours: boolean): LeaderRow[] => {
  const all = [
    ...DEV_FAKE_SCORES.map((s, i) => ({ username: `villager_${i + 1}`, score: s, you: false })),
    ...(yours ? [{ username: 'preview_villager', score, you: true }] : []),
  ].sort((a, b) => b.score - a.score);
  return all.map((r) => ({ ...r, rank: 1 + all.filter((o) => o.score > r.score).length }));
};

const results = (score: number, yours: boolean): ResultsResponse => {
  const all = [...DEV_FAKE_SCORES, score];
  const lower = DEV_FAKE_SCORES.filter((s) => s < score).length;
  const bucketOf = (s: number) => Math.floor(s / 5) * 5;
  const lo = bucketOf(Math.min(...all));
  const hi = bucketOf(Math.max(...all));
  const histogram = [];
  for (let b = lo; b <= hi; b += 5) histogram.push({ bucket: b, count: all.filter((s) => bucketOf(s) === b).length });
  const ranked = board(score, yours);
  return {
    day,
    score,
    medal: medalFor(score, mayor.score),
    mayorScore: mayor.score,
    mayorPlacements: mayor.placements,
    players: yours ? all.length : DEV_FAKE_SCORES.length,
    percentile: DEV_FAKE_SCORES.length ? Math.round((100 * lower) / DEV_FAKE_SCORES.length) : null,
    histogram,
    yourBucket: bucketOf(score),
    streak: yours ? 4 : 0,
    bestStreak: yours ? 9 : 0,
    yourRank: yours ? 1 + DEV_FAKE_SCORES.filter((s) => s > score).length : null,
    top: ranked.slice(0, 10),
    topTowns: ranked.slice(0, 3).map((r) => ({ username: r.username, score: r.score, placements: r.you ? placements : fakeTown })),
    tiles: puzzle.tiles,
    nextDayStartsAt: nextDayStartsAt(new Date()).toISOString(),
    shared: yours && shared,
  };
};

let joined = false;

export const httpApi: HamletApi = {
  getState: () => delay(state()),
  place: async ({ cell, turn }) => {
    if (turn === placements.length - 1 && placements[turn] === cell) return delay({ ok: true, state: state() });
    if (finished()) return delay({ ok: false, reason: 'finished', state: state() });
    if (turn !== placements.length) return delay({ ok: false, reason: 'stale_turn', state: state() });
    if (!isBuildable(applyPlacements(puzzle, placements), cell)) {
      return delay({ ok: false, reason: 'not_buildable', state: state() });
    }
    placements = [...placements, cell];
    localStorage.setItem(storageKey, JSON.stringify(placements));
    return delay({ ok: true, state: state() });
  },
  getResults: () => delay(results(currentScore(), true)),
  previewResults: ({ placements: p }) =>
    delay({
      ...results(scoreBoard(applyPlacements(puzzle, p), puzzle.rule).total, false),
      mayorPlacements: [],
      topTowns: [],
    }),
  getSplash: (): Promise<SplashResponse> =>
    delay({
      day,
      isToday: params.get('old') !== '1',
      rule: puzzle.rule,
      terrain: puzzle.terrain,
      playersToday: DEV_FAKE_SCORES.length,
      played: loggedIn && finished() ? { score: currentScore(), medal: splashMedal ?? medalFor(currentScore(), mayor.score) } : null,
      streak: loggedIn ? 4 : 0,
      todayPostId: params.get('old') === '1' ? 't3_today' : null,
    }),
  share: () => {
    if (shared) return delay({ ok: false, reason: 'already_shared' });
    shared = true;
    return delay({ ok: true });
  },
  claim: ({ placements: p }) => {
    if (placements.length === 0) {
      placements = p;
      localStorage.setItem(storageKey, JSON.stringify(placements));
      return delay({ ok: true, state: state() });
    }
    return delay({ ok: false, state: state() });
  },
  community: () => delay({ joined: joined || params.get('member') === '1' }),
  // ?joinFails=1 acts like an unapproved app: Reddit won't subscribe anyone but the owner.
  join: () => {
    // Like the server, the tap is remembered either way.
    const subscribed = params.get('joinFails') !== '1';
    joined = true;
    return delay({ joined: subscribed });
  },
  leaderboard: () => {
    const all = board(currentScore(), loggedIn && finished());
    const limit = 100;
    const shown = all.slice(0, limit);
    const you = all.slice(limit).find((r) => r.you);
    return delay({ players: all.length, rows: you ? [...shown, you] : shown, more: all.length - shown.length - (you ? 1 : 0) });
  },
};
