import type { Medal, TileKind } from './game/types';
// Request and response types shared by the Hamlet client and server.


export type PlaceFailure = 'not_buildable' | 'stale_turn' | 'finished';

export type ResultsResponse = {
  day: number;
  score: number;
  medal: Medal;
  mayorScore: number;
  mayorPlacements: number[];
  players: number;
  percentile: number | null;
  histogram: { bucket: number; count: number }[];
  yourBucket: number;
  streak: number;
  bestStreak: number;
  yourRank: number | null;
  top: { username: string; score: number }[];
  topTowns: { username: string; score: number; placements: number[] }[];
  /** The day's full tile sequence, so the client can draw any town from its placements. */
  tiles: TileKind[];
  nextDayStartsAt: string;
};
