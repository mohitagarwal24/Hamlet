import type { Store } from './store';

/** Map-backed Store for tests and local preview. */
export const createMemoryStore = (): Store => {
  const strings = new Map<string, string>();
  const expiries = new Map<string, number>();
  const expire = (key: string): void => {
    const at = expiries.get(key);
    if (at !== undefined && at <= Date.now()) {
      strings.delete(key);
      expiries.delete(key);
    }
  };
  const hashes = new Map<string, Map<string, string>>();
  const zsets = new Map<string, Map<string, number>>();

  const sortedMembers = (key: string) =>
    [...(zsets.get(key) ?? new Map<string, number>()).entries()]
      .map(([member, score]) => ({ member, score }))
      .sort((a, b) => a.score - b.score || (a.member < b.member ? -1 : a.member > b.member ? 1 : 0));

  return {
    async get(key) {
      expire(key);
      return strings.get(key);
    },
    async set(key, value, options) {
      expire(key);
      if (options?.nx && strings.has(key)) return '';
      strings.set(key, value);
      if (options?.expiration) expiries.set(key, options.expiration.getTime());
      else expiries.delete(key);
      return 'OK';
    },
    async exists(...keys) {
      return keys.filter((k) => strings.has(k) || hashes.has(k) || zsets.has(k)).length;
    },
    async del(...keys) {
      for (const k of keys) {
        strings.delete(k);
        expiries.delete(k);
        hashes.delete(k);
        zsets.delete(k);
      }
    },
    async hGetAll(key) {
      return Object.fromEntries(hashes.get(key) ?? new Map<string, string>());
    },
    async hSet(key, fieldValues) {
      const hash = hashes.get(key) ?? new Map<string, string>();
      let added = 0;
      for (const [field, value] of Object.entries(fieldValues)) {
        if (!hash.has(field)) added++;
        hash.set(field, value);
      }
      hashes.set(key, hash);
      return added;
    },
    async zAdd(key, ...members) {
      const zset = zsets.get(key) ?? new Map<string, number>();
      let added = 0;
      for (const { member, score } of members) {
        if (!zset.has(member)) added++;
        zset.set(member, score);
      }
      zsets.set(key, zset);
      return added;
    },
    async zRange(key, start, stop, options) {
      const all = sortedMembers(key);
      const ordered = options?.reverse ? all.reverse() : all;
      const end = stop < 0 ? ordered.length + stop : stop;
      return ordered.slice(start, end + 1);
    },
    async zScore(key, member) {
      return zsets.get(key)?.get(member);
    },
    async zCard(key) {
      return zsets.get(key)?.size ?? 0;
    },
  };
};
