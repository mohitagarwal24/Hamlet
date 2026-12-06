import type { Medal, Puzzle, RuleId, TileKind } from './game/types';
// Request and response types shared by the Hamlet client and server.


export type PlaceFailure = 'not_buildable' | 'stale_turn' | 'finished';

/** A leaderboard row. Tied scores share a rank (1, 2, 2, 4). */
export type LeaderRow = { rank: number; username: string; score: number; you: boolean };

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
  /** The first ten rows of today's leaderboard. */
  top: LeaderRow[];
  topTowns: { username: string; score: number; placements: number[] }[];
  /** The day's full tile sequence, so the client can draw any town from its placements. */
  tiles: TileKind[];
  nextDayStartsAt: string;
  /** Whether this player already posted today's town in the comments. */
  shared: boolean;
};

/** Today's full leaderboard, up to a limit; your own row is added at the end if you're further down. */
export type LeaderboardResponse = { players: number; rows: LeaderRow[]; more: number };

export type GameStateResponse = {
  day: number;
  isToday: boolean;
  loggedIn: boolean;
  username: string | null;
  terrain: Puzzle['terrain'];
  rule: RuleId;
  totalTiles: number;
  placements: number[];
  /** tiles[0 .. placements + 3): the current tile and the next two. All tiles when logged out or finished. */
  revealed: TileKind[];
  score: number;
  finished: boolean;
  streak: number;
  playersToday: number;
};

export type PlaceRequest = { cell: number; turn: number };

export type PlaceResponse =
  | { ok: true; state: GameStateResponse }
  | { ok: false; reason: PlaceFailure; state: GameStateResponse };

/** Logged-out results: scored and compared, never stored. */
export type PreviewResultsRequest = { placements: number[] };

export type ShareResponse =
  | { ok: true }
  | { ok: false; reason: 'already_shared' | 'not_finished' | 'logged_out' };

export type SplashResponse = {
  day: number;
  isToday: boolean;
  rule: RuleId;
  terrain: Puzzle['terrain'];
  playersToday: number;
  played: { score: number; medal: Medal } | null;
  streak: number;
  todayPostId: string | null;
};

/** Whether the player joined this subreddit through the game (or was sent there to join). */
export type CommunityResponse = { joined: boolean };
/** `joined: false` means Reddit didn't subscribe them; the game opens the subreddit instead. */
export type JoinResponse = { joined: boolean };

export type ErrorResponse = { status: 'error'; message: string };

/** A town finished while logged out, submitted after logging in. */
export type ClaimRequest = { placements: number[] };
export type ClaimResponse = { ok: boolean; state: GameStateResponse };
