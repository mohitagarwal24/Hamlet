import type { Store } from './store';

/** Map-backed Store for tests and local preview. */
export const createMemoryStore = (): Store => {
  const strings = new Map<string, string>();
  const hashes = new Map<string, Map<string, string>>();
  const zsets = new Map<string, Map<string, number>>();
  const expiries = new Map<string, number>();
  /** Drops a key of any type once its expiry time has passed. */
  const expire = (key: string): void => {
    const at = expiries.get(key);
    if (at !== undefined && at <= Date.now()) {
      strings.delete(key);
      hashes.delete(key);
      zsets.delete(key);
      expiries.delete(key);
    }
  };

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
      keys.forEach(expire);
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
    async expire(key, seconds) {
      expire(key);
      if (strings.has(key) || hashes.has(key) || zsets.has(key)) {
        expiries.set(key, Date.now() + seconds * 1000);
      }
    },
    async hGetAll(key) {
      expire(key);
      return Object.fromEntries(hashes.get(key) ?? new Map<string, string>());
    },
    async hSet(key, fieldValues) {
      expire(key);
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
      expire(key);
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
      expire(key);
      const all = sortedMembers(key);
      const ordered = options?.reverse ? all.reverse() : all;
      const end = stop < 0 ? ordered.length + stop : stop;
      return ordered.slice(start, end + 1);
    },
    async zScore(key, member) {
      expire(key);
      return zsets.get(key)?.get(member);
    },
    async zCard(key) {
      expire(key);
      return zsets.get(key)?.size ?? 0;
    },
  };
};
