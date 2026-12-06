import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ResultsResponse } from '../../shared/api';
import { emptyCells, initialBoard } from '../../shared/game/board';
import { dayNumberFor } from '../../shared/days';
import { getPuzzleRecord, resolveDayForPost } from '../core/days';
import { createMemoryStore } from '../core/memoryStore';
import { getRun, saveRun } from '../core/runs';
import type { Store } from '../core/store';

type Ctx = { postId?: string; userId?: string; username?: string; subredditName: string };

const h = vi.hoisted(() => {
  const ctx: Ctx = { postId: 't3_post', userId: 't2_alice', username: 'alice', subredditName: 'HamletTest' };
  const state: { store: Store | null } = { store: null };
  return {
    ctx,
    state,
    getCurrentUsername: vi.fn(async () => 'alice'),
    submitComment: vi.fn(async (_opts: { id: string; text: string; runAs?: string }) => ({
      id: 't1_thread',
      distinguish: async () => {},
    })),
    subscribeToCurrentSubreddit: vi.fn(async () => {}),
  };
});

const current = (): Store => {
  if (!h.state.store) throw new Error('store not set');
  return h.state.store;
};

vi.mock('@devvit/web/server', () => ({
  context: h.ctx,
  reddit: {
    getCurrentUsername: h.getCurrentUsername,
    submitComment: h.submitComment,
    subscribeToCurrentSubreddit: h.subscribeToCurrentSubreddit,
  },
  redis: {
    get: (k: string) => current().get(k),
    set: (k: string, v: string, o?: { nx?: boolean; expiration?: Date }) => current().set(k, v, o),
    exists: (...k: string[]) => current().exists(...k),
    del: (...k: string[]) => current().del(...k),
    expire: (k: string, sec: number) => current().expire(k, sec),
    hGetAll: (k: string) => current().hGetAll(k),
    hSet: (k: string, f: Record<string, string>) => current().hSet(k, f),
    zAdd: (k: string, ...m: { member: string; score: number }[]) => current().zAdd(k, ...m),
    zRange: (k: string, a: number, b: number, o?: { by: 'rank'; reverse?: boolean }) => current().zRange(k, a, b, o),
    zScore: (k: string, m: string) => current().zScore(k, m),
    zCard: (k: string) => current().zCard(k),
  },
}));

const { api } = await import('./api');

const json = (body: unknown) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const setup = async () => {
  const day = await resolveDayForPost(current(), 't3_post', new Date());
  const record = await getPuzzleRecord(current(), day);
  const town = emptyCells(initialBoard(record)).slice(0, record.tiles.length);
  return { day, record, town };
};

beforeEach(() => {
  h.state.store = createMemoryStore();
  h.ctx.userId = 't2_alice';
  h.ctx.username = 'alice';
  h.getCurrentUsername.mockClear();
  h.submitComment.mockClear();
  h.subscribeToCurrentSubreddit.mockReset();
});

describe('POST /results/preview', () => {
  it('refuses logged-in players', async () => {
    const { town } = await setup();
    const res = await api.request('/results/preview', json({ placements: town }));
    expect(res.status).toBe(400);
  });

  it('scores a logged-out town without revealing the Mayor’s or anyone’s town', async () => {
    const { town } = await setup();
    h.ctx.userId = undefined;
    const res = await api.request('/results/preview', json({ placements: town }));
    expect(res.status).toBe(200);
    const body: ResultsResponse = await res.json();
    expect(body.mayorPlacements).toEqual([]);
    expect(body.topTowns).toEqual([]);
  });
});

describe('finishing and recording', () => {
  it('records the score when the last tile is placed', async () => {
    const { day, town } = await setup();
    for (const [turn, cell] of town.entries()) await api.request('/place', json({ cell, turn }));
    expect(await current().zScore(`day:${day}:scores`, 't2_alice')).toBeDefined();
  });

  it('heals a finished run whose recording failed, when results are opened', async () => {
    const { day, town } = await setup();
    await saveRun(current(), 't2_alice', {
      day, placements: town, finished: true, score: 30, username: 'alice', startedDay: dayNumberFor(new Date()),
    });
    const res = await api.request('/results');
    expect(res.status).toBe(200);
    const body: ResultsResponse = await res.json();
    expect(body.yourRank).toBe(1);
    expect((await getRun(current(), day, 't2_alice'))?.recorded).toBe(true);
  });

  it('saves a claimed logged-out town unranked', async () => {
    const { day, town } = await setup();
    const res = await api.request('/claim', json({ placements: town }));
    expect(res.status).toBe(200);
    expect(await current().zCard(`day:${day}:scores`)).toBe(0);
    expect((await getRun(current(), day, 't2_alice'))?.unranked).toBe(true);
  });
});

describe('GET /splash', () => {
  it('renders the feed preview without calling the Reddit API', async () => {
    await setup();
    const res = await api.request('/splash');
    expect(res.status).toBe(200);
    expect(h.getCurrentUsername).not.toHaveBeenCalled();
  });
});

describe('POST /share', () => {
  it('replies to the pinned share thread from the player’s account, once', async () => {
    const { day, town } = await setup();
    for (const [turn, cell] of town.entries()) await api.request('/place', json({ cell, turn }));
    const first = await api.request('/share', json({}));
    expect(await first.json()).toEqual({ ok: true });

    const calls = h.submitComment.mock.calls.map(([opts]) => opts);
    const thread = calls.find((o) => o.runAs === 'APP');
    const reply = calls.find((o) => o.runAs === 'USER');
    expect(thread?.id).toBe('t3_post');
    expect(reply?.id).toBe('t1_thread');
    expect(reply?.text).toContain(`u/alice's hamlet · Day ${day}`);

    const second = await api.request('/share', json({}));
    expect(await second.json()).toEqual({ ok: false, reason: 'already_shared' });
    expect(h.submitComment.mock.calls.filter(([o]) => o.runAs === 'USER')).toHaveLength(1);
  });

  it('tells the results card the town is already shared, so it doesn’t offer to post again', async () => {
    const { town } = await setup();
    for (const [turn, cell] of town.entries()) await api.request('/place', json({ cell, turn }));
    const before: ResultsResponse = await (await api.request('/results')).json();
    expect(before.shared).toBe(false);
    await api.request('/share', json({}));
    const after: ResultsResponse = await (await api.request('/results')).json();
    expect(after.shared).toBe(true);
  });
});

describe('joining the subreddit', () => {
  const joined = async () => (await api.request('/community')).json();

  it('subscribes the player only when they tap Join, then remembers it', async () => {
    expect(await joined()).toEqual({ joined: false });
    expect(h.subscribeToCurrentSubreddit).not.toHaveBeenCalled();
    const res = await api.request('/join', json({}));
    expect(await res.json()).toEqual({ joined: true });
    expect(h.subscribeToCurrentSubreddit).toHaveBeenCalledTimes(1);
    expect(await joined()).toEqual({ joined: true });
  });

  it('reports not joined when Reddit refuses, so the game can open the subreddit, and remembers the tap', async () => {
    h.subscribeToCurrentSubreddit.mockRejectedValueOnce(new Error('permission not granted'));
    expect(await (await api.request('/join', json({}))).json()).toEqual({ joined: false });
    expect(await joined()).toEqual({ joined: true });
  });

  it('never subscribes a logged-out visitor', async () => {
    h.ctx.userId = undefined;
    expect(await (await api.request('/join', json({}))).json()).toEqual({ joined: false });
    expect(await joined()).toEqual({ joined: false });
    expect(h.subscribeToCurrentSubreddit).not.toHaveBeenCalled();
  });
});
