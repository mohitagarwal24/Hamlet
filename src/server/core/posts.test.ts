import { describe, expect, it } from 'vitest';
import { dayPostKey, postDayKey, puzzleKey, shareThreadKey } from './keys';
import { createMemoryStore } from './memoryStore';
import { createPostForDay, ensureDailyPost, findDailyFlair, getShareThread, postTitle } from './posts';
import type { PostDeps } from './posts';

const fakeDeps = (): PostDeps & { titles: string[]; pinned: string[]; threads: string[]; flaired: string[] } => {
  const titles: string[] = [];
  const pinned: string[] = [];
  const threads: string[] = [];
  const flaired: string[] = [];
  return {
    store: createMemoryStore(),
    titles,
    pinned,
    threads,
    flaired,
    flair: async (postId: string) => {
      flaired.push(postId);
    },
    submit: async (title: string) => {
      titles.push(title);
      return { id: `t3_post${titles.length}` };
    },
    pin: async (postId: string) => {
      pinned.push(postId);
    },
    createShareThread: async (postId: string) => {
      threads.push(postId);
      return `t1_thread_${postId}`;
    },
  };
};

describe('postTitle', () => {
  it('names the day and the rule', () => {
    expect(postTitle(12, 'market_day')).toBe('Hamlet #12 · Market Day');
  });
});

describe('ensureDailyPost', () => {
  it('creates one post per day even when called twice', async () => {
    const deps = fakeDeps();
    const first = await ensureDailyPost(deps, 5);
    const second = await ensureDailyPost(deps, 5);
    expect(first).toEqual({ postId: 't3_post1', created: true });
    expect(second).toEqual({ postId: 't3_post1', created: false });
    expect(deps.titles).toHaveLength(1);
    expect(deps.titles[0]).toMatch(/^Hamlet #5 · /);
  });

  it('maps the post to its day and prepares the puzzle', async () => {
    const deps = fakeDeps();
    const { postId } = await ensureDailyPost(deps, 6);
    expect(await deps.store.get(postDayKey(postId))).toBe('6');
    expect(await deps.store.get(dayPostKey(6))).toBe(postId);
    expect(await deps.store.get(puzzleKey(6))).toBeDefined();
  });
});

describe('createPostForDay', () => {
  it('always creates a new post mapped to the day, keeping the first as the day’s post', async () => {
    const deps = fakeDeps();
    const daily = await ensureDailyPost(deps, 7);
    const extra = await createPostForDay(deps, 7);
    expect(extra.postId).not.toBe(daily.postId);
    expect(await deps.store.get(postDayKey(extra.postId))).toBe('7');
    expect(await deps.store.get(dayPostKey(7))).toBe(daily.postId);
  });

  it('becomes the day’s post when none exists yet', async () => {
    const deps = fakeDeps();
    const { postId } = await createPostForDay(deps, 8);
    expect(await deps.store.get(dayPostKey(8))).toBe(postId);
  });
});

describe('ensureDailyPost failure', () => {
  it('releases the lock when submitting fails so a later call can retry', async () => {
    const deps = fakeDeps();
    const failing: PostDeps = {
      ...deps,
      submit: async () => {
        throw new Error('reddit down');
      },
    };
    await expect(ensureDailyPost(failing, 9)).rejects.toThrow('reddit down');
    expect(await ensureDailyPost(deps, 9)).toEqual({ postId: 't3_post1', created: true });
  });
});

describe('daily post lock', () => {
  it('expires so a crashed post creation cannot block the day forever', async () => {
    const deps = fakeDeps();
    const seen: { key: string; value: string; expiration?: Date }[] = [];
    const spyStore = {
      ...deps.store,
      set: async (key: string, value: string, options?: { nx?: boolean; expiration?: Date }) => {
        seen.push({ key, value, ...(options?.expiration ? { expiration: options.expiration } : {}) });
        return deps.store.set(key, value, options);
      },
    };
    await ensureDailyPost({ ...deps, store: spyStore }, 10);
    const lock = seen.find((s) => s.key === dayPostKey(10) && s.value === 'pending');
    expect(lock?.expiration?.getTime()).toBeGreaterThan(Date.now());
  });

  it('does not report the lock value as a post id while another call is creating the post', async () => {
    const deps = fakeDeps();
    await deps.store.set(dayPostKey(11), 'pending');
    expect(await ensureDailyPost(deps, 11)).toEqual({ postId: '', created: false });
    expect(deps.titles).toHaveLength(0);
  });
});

describe('memory store expiry', () => {
  it('drops keys whose expiration has passed', async () => {
    const deps = fakeDeps();
    await deps.store.set('old', 'x', { expiration: new Date(Date.now() - 1000) });
    await deps.store.set('fresh', 'y', { expiration: new Date(Date.now() + 60_000) });
    expect(await deps.store.get('old')).toBeUndefined();
    expect(await deps.store.get('fresh')).toBe('y');
    expect(await deps.store.set('old', 'z', { nx: true })).toBe('OK');
  });
});

describe('preparing a new post', () => {
  it('pins the daily post and opens a pinned share thread for score comments', async () => {
    const deps = fakeDeps();
    const { postId } = await ensureDailyPost(deps, 12);
    expect(deps.pinned).toEqual([postId]);
    expect(deps.flaired).toEqual([postId]);
    expect(await deps.store.get(shareThreadKey(postId))).toBe(`t1_thread_${postId}`);
  });

  it('does the same for posts created from the moderator menu', async () => {
    const deps = fakeDeps();
    const { postId } = await createPostForDay(deps, 12);
    expect(deps.pinned).toEqual([postId]);
    expect(deps.flaired).toEqual([postId]);
    expect(await deps.store.get(shareThreadKey(postId))).toBe(`t1_thread_${postId}`);
  });

  it('still creates the post when pinning, flair or the share thread fails', async () => {
    const deps = fakeDeps();
    const flaky: PostDeps = {
      ...deps,
      pin: async () => {
        throw new Error('not a moderator');
      },
      flair: async () => {
        throw new Error('flair disabled');
      },
      createShareThread: async () => {
        throw new Error('rate limited');
      },
    };
    expect(await ensureDailyPost(flaky, 13)).toEqual({ postId: 't3_post1', created: true });
  });
});

describe('getShareThread', () => {
  it('reuses the stored share thread', async () => {
    const deps = fakeDeps();
    await deps.store.set(shareThreadKey('t3_x'), 't1_existing');
    expect(await getShareThread(deps, 't3_x')).toBe('t1_existing');
    expect(deps.threads).toEqual([]);
  });

  it('creates one for older posts that have none', async () => {
    const deps = fakeDeps();
    expect(await getShareThread(deps, 't3_old')).toBe('t1_thread_t3_old');
    expect(await deps.store.get(shareThreadKey('t3_old'))).toBe('t1_thread_t3_old');
  });
});

describe('findDailyFlair', () => {
  it('finds the subreddit’s Daily post flair whatever its capitals or spacing', () => {
    const templates = [
      { id: 'a', text: 'Strategy' },
      { id: 'b', text: ' daily ' },
    ];
    expect(findDailyFlair(templates)).toBe('b');
  });

  it('returns undefined when the subreddit has no Daily flair yet', () => {
    expect(findDailyFlair([{ id: 'a', text: 'Daily puzzle talk' }])).toBeUndefined();
  });
});
