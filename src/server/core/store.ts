import { redis } from '@devvit/web/server';

/** The subset of the Devvit redis client Hamlet uses. Lets core logic run on an in-memory fake in tests. */
export type Store = {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string, options?: { nx?: boolean; expiration?: Date }): Promise<string>;
  exists(...keys: string[]): Promise<number>;
  del(...keys: string[]): Promise<void>;
  expire(key: string, seconds: number): Promise<void>;
  hGetAll(key: string): Promise<Record<string, string>>;
  hSet(key: string, fieldValues: Record<string, string>): Promise<number>;
  zAdd(key: string, ...members: { member: string; score: number }[]): Promise<number>;
  zRange(
    key: string,
    start: number,
    stop: number,
    options?: { by: 'rank'; reverse?: boolean }
  ): Promise<{ member: string; score: number }[]>;
  zScore(key: string, member: string): Promise<number | undefined>;
  zCard(key: string): Promise<number>;
};

/** Compile-time proof that the real Devvit client satisfies Store. */
export const appStore: Store = redis;
