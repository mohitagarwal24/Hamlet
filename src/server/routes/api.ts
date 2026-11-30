import { Hono } from 'hono';
import type { Context as HonoContext } from 'hono';
import { context, reddit } from '@devvit/web/server';
import type {
  ErrorResponse,
  GameStateResponse,
  PlaceRequest,
  PlaceResponse,
  PreviewResultsRequest,
  ResultsResponse,
  SplashResponse,
} from '../../shared/api';
import { applyPlacements } from '../../shared/game/board';
import { scoreBoard } from '../../shared/game/score';
import type { PuzzleRecord } from '../../shared/game/types';
import { getPuzzleRecord, resolveDayForPost } from '../core/days';
import { buildResults, finishRun } from '../core/leaderboard';
import { getRun, placeTile } from '../core/runs';
import type { Run } from '../core/runs';
import { buildGameState, buildSplash } from '../core/state';
import { appStore as store } from '../core/store';

export const api = new Hono();

const fail = (c: HonoContext, status: 400 | 404 | 409 | 500, message: string) =>
  c.json<ErrorResponse>({ status: 'error', message }, status);

const currentUser = async (): Promise<{ userId: string | null; username: string | null }> => {
  const userId = context.userId ?? null;
  if (!userId) return { userId: null, username: null };
  const username = (await reddit.getCurrentUsername()) ?? context.username ?? null;
  return { userId, username };
};

const recordForPost = async (now: Date): Promise<PuzzleRecord | null> => {
  const postId = context.postId;
  if (!postId) return null;
  const day = await resolveDayForPost(store, postId, now);
  return getPuzzleRecord(store, day);
};

const isCell = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n);

api.get('/health', (c) => c.json({ ok: true }));

api.get('/state', async (c) => {
  try {
    const now = new Date();
    const record = await recordForPost(now);
    if (!record) return fail(c, 400, 'postId missing from context');
    const { userId, username } = await currentUser();
    return c.json<GameStateResponse>(await buildGameState(store, { record, userId, username, now }));
  } catch (error) {
    console.error('GET /api/state failed', error);
    return fail(c, 500, 'Could not load the game');
  }
});

api.post('/place', async (c) => {
  try {
    const now = new Date();
    const record = await recordForPost(now);
    if (!record) return fail(c, 400, 'postId missing from context');
    const { userId, username } = await currentUser();
    if (!userId) return fail(c, 400, 'Log in to save placements');
    const body = await c.req.json<Partial<PlaceRequest>>();
    if (!isCell(body.cell) || !isCell(body.turn)) return fail(c, 400, 'cell and turn must be integers');

    const result = await placeTile(store, {
      record,
      userId,
      username: username ?? 'villager',
      cell: body.cell,
      turn: body.turn,
    });
    if (result.ok && result.justFinished) {
      await finishRun(store, { record, run: result.run, userId, now });
    }
    const state = await buildGameState(store, { record, userId, username, now });
    return c.json<PlaceResponse>(
      result.ok ? { ok: true, state } : { ok: false, reason: result.reason, state }
    );
  } catch (error) {
    console.error('POST /api/place failed', error);
    return fail(c, 500, 'Could not place the tile');
  }
});

api.get('/results', async (c) => {
  try {
    const now = new Date();
    const record = await recordForPost(now);
    if (!record) return fail(c, 400, 'postId missing from context');
    const { userId } = await currentUser();
    if (!userId) return fail(c, 400, 'Log in to see saved results');
    const run = await getRun(store, record.day, userId);
    if (!run?.finished) return fail(c, 409, 'Finish your town first');
    return c.json<ResultsResponse>(await buildResults(store, { record, run, userId, now }));
  } catch (error) {
    console.error('GET /api/results failed', error);
    return fail(c, 500, 'Could not load results');
  }
});

api.post('/results/preview', async (c) => {
  try {
    const now = new Date();
    const record = await recordForPost(now);
    if (!record) return fail(c, 400, 'postId missing from context');
    const body = await c.req.json<Partial<PreviewResultsRequest>>();
    const placements = Array.isArray(body.placements) ? body.placements.filter(isCell) : [];
    if (placements.length !== record.tiles.length) return fail(c, 400, 'A finished town is required');
    let score: number;
    try {
      score = scoreBoard(applyPlacements(record, placements), record.rule).total;
    } catch {
      return fail(c, 400, 'Invalid town');
    }
    const run: Run = { day: record.day, placements, finished: true, score, username: '' };
    return c.json<ResultsResponse>(await buildResults(store, { record, run, userId: null, now }));
  } catch (error) {
    console.error('POST /api/results/preview failed', error);
    return fail(c, 500, 'Could not score the town');
  }
});

api.get('/splash', async (c) => {
  try {
    const now = new Date();
    const record = await recordForPost(now);
    if (!record) return fail(c, 400, 'postId missing from context');
    const { userId } = await currentUser();
    return c.json<SplashResponse>(await buildSplash(store, { record, userId, now }));
  } catch (error) {
    console.error('GET /api/splash failed', error);
    return fail(c, 500, 'Could not load today’s hamlet');
  }
});
