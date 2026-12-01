import { describe, expect, it } from 'vitest';
import { dayPostKey, postDayKey, puzzleKey } from './keys';
import { createMemoryStore } from './memoryStore';
import { createPostForDay, ensureDailyPost, postTitle } from './posts';
import type { PostDeps } from './posts';

const fakeDeps = (): PostDeps & { titles: string[] } => {
  const titles: string[] = [];
  return {
    store: createMemoryStore(),
    titles,
    submit: async (title: string) => {
      titles.push(title);
      return { id: `t3_post${titles.length}` };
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
      store: deps.store,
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
    await ensureDailyPost({ store: spyStore, submit: deps.submit }, 10);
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
