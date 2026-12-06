import { Hono } from 'hono';
import type { Context as HonoContext } from 'hono';
import { context, reddit } from '@devvit/web/server';
import type {
  ClaimRequest,
  ClaimResponse,
  CommunityResponse,
  ErrorResponse,
  GameStateResponse,
  PlaceRequest,
  PlaceResponse,
  PreviewResultsRequest,
  ResultsResponse,
  JoinResponse,
  LeaderboardResponse,
  ShareResponse,
  SplashResponse,
} from '../../shared/api';
import { medalFor } from '../../shared/game/medals';
import { RULES } from '../../shared/game/rulesOfDay';
import { shareText } from '../../shared/game/share';
import { applyPlacements } from '../../shared/game/board';
import type { PuzzleRecord } from '../../shared/game/types';
import { hasJoined, joinSubreddit } from '../core/community';
import { getPuzzleRecord, resolveDayForPost } from '../core/days';
import { buildLeaderboard, buildPreviewResults, buildResults, recordFinishedRun } from '../core/leaderboard';
import { claimRun, getRun, placeTile } from '../core/runs';
import { RETENTION_SECONDS, sharedKey } from '../core/keys';
import { isCommentId, postDeps } from '../core/postDeps';
import { getShareThread } from '../core/posts';
import { buildGameState, buildSplash } from '../core/state';
import { appStore as store } from '../core/store';

export const api = new Hono();

const fail = (c: HonoContext, status: 400 | 404 | 409 | 500, message: string) =>
  c.json<ErrorResponse>({ status: 'error', message }, status);

const currentUser = async (): Promise<{ userId: string | null; username: string | null }> => {
  const userId = context.userId ?? null;
  if (!userId) return { userId: null, username: null };
  const username = context.username ?? (await reddit.getCurrentUsername()) ?? null;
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
      now,
    });
    // Also covers a retried final placement whose recording failed the first time.
    if (result.ok && result.run.finished) {
      await recordFinishedRun(store, { record, run: result.run, userId, now });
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
    const recorded = await recordFinishedRun(store, { record, run, userId, now });
    return c.json<ResultsResponse>(await buildResults(store, { record, run: recorded, userId, now }));
  } catch (error) {
    console.error('GET /api/results failed', error);
    return fail(c, 500, 'Could not load results');
  }
});

/** Everyone who played this post's day, for "See all players" under Top towns. */
api.get('/leaderboard', async (c) => {
  try {
    const record = await recordForPost(new Date());
    if (!record) return fail(c, 400, 'postId missing from context');
    const { userId } = await currentUser();
    return c.json<LeaderboardResponse>(await buildLeaderboard(store, { day: record.day, userId }));
  } catch (error) {
    console.error('GET /api/leaderboard failed', error);
    return fail(c, 500, 'Could not load the leaderboard');
  }
});

api.post('/results/preview', async (c) => {
  try {
    const now = new Date();
    const record = await recordForPost(now);
    if (!record) return fail(c, 400, 'postId missing from context');
    const { userId } = await currentUser();
    const body = await c.req.json<Partial<PreviewResultsRequest>>();
    const placements = Array.isArray(body.placements) ? body.placements.filter(isCell) : [];
    const preview = await buildPreviewResults(store, { record, userId, placements, now });
    if (!preview.ok) {
      return fail(c, 400, preview.reason === 'logged_in' ? 'Use your saved results' : 'A complete, valid town is required');
    }
    return c.json<ResultsResponse>(preview.results);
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
    // Feed previews render often: use the request context only, no Reddit API calls.
    const userId = context.userId ?? null;
    return c.json<SplashResponse>(await buildSplash(store, { record, userId, now }));
  } catch (error) {
    console.error('GET /api/splash failed', error);
    return fail(c, 500, 'Could not load today’s hamlet');
  }
});

api.post('/share', async (c) => {
  try {
    const now = new Date();
    const postId = context.postId;
    const record = await recordForPost(now);
    if (!record || !postId) return fail(c, 400, 'postId missing from context');
    const { userId, username } = await currentUser();
    if (!userId) return c.json<ShareResponse>({ ok: false, reason: 'logged_out' });
    const run = await getRun(store, record.day, userId);
    if (!run?.finished) return c.json<ShareResponse>({ ok: false, reason: 'not_finished' });
    const won = await store.set(sharedKey(record.day, userId), '1', {
      nx: true,
      expiration: new Date(Date.now() + RETENTION_SECONDS * 1000),
    });
    if (!won) return c.json<ShareResponse>({ ok: false, reason: 'already_shared' });
    const text = shareText({
      username: username ?? run.username,
      day: record.day,
      score: run.score,
      medal: medalFor(run.score, record.mayor.score),
      board: applyPlacements(record, run.placements),
      ruleName: RULES[record.rule].name,
    });
    try {
      // Devvit rules: score comments reply to the app's pinned share thread, posted as the player.
      const threadId = await getShareThread(postDeps, postId);
      if (!isCommentId(threadId)) throw new Error(`Bad share thread id: ${threadId}`);
      await reddit.submitComment({ id: threadId, text, runAs: 'USER' });
    } catch (error) {
      await store.del(sharedKey(record.day, userId));
      throw error;
    }
    return c.json<ShareResponse>({ ok: true });
  } catch (error) {
    console.error('POST /api/share failed', error);
    return fail(c, 500, 'Could not post your town');
  }
});

api.get('/community', async (c) => {
  try {
    const userId = context.userId ?? null;
    return c.json<CommunityResponse>({ joined: userId ? await hasJoined(store, userId) : false });
  } catch (error) {
    console.error('GET /api/community failed', error);
    return fail(c, 500, 'Could not load the community');
  }
});

/** Devvit user action: only ever called from the player's own tap on "Join r/…". */
api.post('/join', async (c) => {
  try {
    const userId = context.userId ?? null;
    if (!userId) return c.json<JoinResponse>({ joined: false });
    const joined = await joinSubreddit(store, userId, () => reddit.subscribeToCurrentSubreddit());
    return c.json<JoinResponse>({ joined });
  } catch (error) {
    console.error('POST /api/join failed', error);
    return fail(c, 500, 'Could not join right now');
  }
});

api.post('/claim', async (c) => {
  try {
    const now = new Date();
    const record = await recordForPost(now);
    if (!record) return fail(c, 400, 'postId missing from context');
    const { userId, username } = await currentUser();
    if (!userId) return fail(c, 400, 'Log in to save your town');
    const body = await c.req.json<Partial<ClaimRequest>>();
    const placements = Array.isArray(body.placements) ? body.placements.filter(isCell) : [];
    const claimed = await claimRun(store, { record, userId, username: username ?? 'villager', placements, now });
    if (claimed.ok && claimed.run) await recordFinishedRun(store, { record, run: claimed.run, userId, now });
    const state = await buildGameState(store, { record, userId, username, now });
    return c.json<ClaimResponse>({ ok: claimed.ok, state });
  } catch (error) {
    console.error('POST /api/claim failed', error);
    return fail(c, 500, 'Could not save your town');
  }
});
