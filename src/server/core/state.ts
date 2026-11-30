import type { GameStateResponse, SplashResponse } from '../../shared/api';
import { medalFor } from '../../shared/game/medals';
import type { PuzzleRecord } from '../../shared/game/types';
import { dayNumberFor } from './days';
import { dayPostKey, scoresKey } from './keys';
import { getRun } from './runs';
import { displayStreak, getStats } from './stats';
import type { Store } from './store';

const LOOKAHEAD = 3; // the current tile plus the next two

export const buildGameState = async (
  store: Store,
  args: { record: PuzzleRecord; userId: string | null; username: string | null; now: Date }
): Promise<GameStateResponse> => {
  const { record, userId, username, now } = args;
  const today = dayNumberFor(now);
  const run = userId ? await getRun(store, record.day, userId) : null;
  const stats = userId ? await getStats(store, userId) : null;
  const placements = run?.placements ?? [];
  const finished = run?.finished ?? false;
  const revealed =
    userId === null || finished
      ? record.tiles
      : record.tiles.slice(0, Math.min(placements.length + LOOKAHEAD, record.tiles.length));

  return {
    day: record.day,
    isToday: record.day === today,
    loggedIn: userId !== null,
    username,
    terrain: record.terrain,
    rule: record.rule,
    totalTiles: record.tiles.length,
    placements,
    revealed,
    score: run?.score ?? 0,
    finished,
    streak: stats ? displayStreak(stats, today) : 0,
    playersToday: await store.zCard(scoresKey(record.day)),
  };
};

export const buildSplash = async (
  store: Store,
  args: { record: PuzzleRecord; userId: string | null; now: Date }
): Promise<SplashResponse> => {
  const { record, userId, now } = args;
  const today = dayNumberFor(now);
  const run = userId ? await getRun(store, record.day, userId) : null;
  const stats = userId ? await getStats(store, userId) : null;
  const todayPost = await store.get(dayPostKey(today));
  return {
    day: record.day,
    isToday: record.day === today,
    rule: record.rule,
    terrain: record.terrain,
    playersToday: await store.zCard(scoresKey(record.day)),
    played: run?.finished ? { score: run.score, medal: medalFor(run.score, record.mayor.score) } : null,
    streak: stats ? displayStreak(stats, today) : 0,
    todayPostId: todayPost && todayPost !== 'pending' ? todayPost : null,
  };
};
