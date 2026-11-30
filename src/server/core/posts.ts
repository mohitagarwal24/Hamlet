import { RULES } from '../../shared/game/rulesOfDay';
import type { RuleId } from '../../shared/game/types';
import { getPuzzleRecord } from './days';
import { dayPostKey, postDayKey } from './keys';
import type { Store } from './store';

export type PostDeps = { store: Store; submit: (title: string) => Promise<{ id: string }> };

const PENDING = 'pending';

export const postTitle = (day: number, rule: RuleId): string => `Hamlet #${day} · ${RULES[rule].name}`;

const submitForDay = async (deps: PostDeps, day: number): Promise<string> => {
  const record = await getPuzzleRecord(deps.store, day);
  const post = await deps.submit(postTitle(day, record.rule));
  await deps.store.set(postDayKey(post.id), String(day));
  return post.id;
};

/** Creates the day's post exactly once (cron, install trigger). */
export const ensureDailyPost = async (
  deps: PostDeps,
  day: number
): Promise<{ postId: string; created: boolean }> => {
  const key = dayPostKey(day);
  const existing = await deps.store.get(key);
  if (existing && existing !== PENDING) return { postId: existing, created: false };
  const won = await deps.store.set(key, PENDING, { nx: true });
  if (!won) return { postId: (await deps.store.get(key)) ?? '', created: false };
  try {
    const postId = await submitForDay(deps, day);
    await deps.store.set(key, postId);
    return { postId, created: true };
  } catch (error) {
    await deps.store.del(key);
    throw error;
  }
};

/** Always creates a new post for the day (moderator menu). The first post stays the day's post. */
export const createPostForDay = async (deps: PostDeps, day: number): Promise<{ postId: string }> => {
  const postId = await submitForDay(deps, day);
  const key = dayPostKey(day);
  const existing = await deps.store.get(key);
  if (!existing || existing === PENDING) await deps.store.set(key, postId);
  return { postId };
};
