import { describe, expect, it } from 'vitest';
import { hasJoined, joinSubreddit } from './community';
import { joinedKey, RETENTION_SECONDS } from './keys';
import { createMemoryStore } from './memoryStore';
import type { Store } from './store';

describe('joinSubreddit', () => {
  it('records the join with the 30-day player-data expiry', async () => {
    const store = createMemoryStore();
    const seen: { key: string; expiration?: Date }[] = [];
    const spy: Store = {
      ...store,
      set: async (key, value, options) => {
        seen.push({ key, ...(options?.expiration ? { expiration: options.expiration } : {}) });
        return store.set(key, value, options);
      },
    };
    expect(await joinSubreddit(spy, 't2_bob', async () => {})).toBe(true);
    expect(await hasJoined(store, 't2_bob')).toBe(true);
    const expiresIn = (seen.find((s) => s.key === joinedKey('t2_bob'))?.expiration?.getTime() ?? 0) - Date.now();
    expect(expiresIn).toBeGreaterThan((RETENTION_SECONDS - 60) * 1000);
    expect(expiresIn).toBeLessThanOrEqual(RETENTION_SECONDS * 1000);
  });

  it('reports a refused subscribe, but remembers the tap so the button shows Joined afterwards', async () => {
    const store = createMemoryStore();
    const refused = async () => {
      throw new Error('permission not granted');
    };
    expect(await hasJoined(store, 't2_bob')).toBe(false);
    expect(await joinSubreddit(store, 't2_bob', refused)).toBe(false);
    expect(await store.get(joinedKey('t2_bob'))).toBe('opened');
    expect(await hasJoined(store, 't2_bob')).toBe(true);
  });
});
