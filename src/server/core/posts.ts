import { RULES } from '../../shared/game/rulesOfDay';
import type { RuleId } from '../../shared/game/types';
import { getPuzzleRecord } from './days';
import { dayPostKey, postDayKey, shareThreadKey } from './keys';
import type { Store } from './store';

export type PostDeps = {
  store: Store;
  submit: (title: string) => Promise<{ id: string }>;
  /** Pins the post to the top of the subreddit. */
  pin: (postId: string) => Promise<void>;
  /** Tags the post with the subreddit's Daily post flair, so featured surfaces can pick it out. */
  flair: (postId: string) => Promise<void>;
  /** Posts the app's pinned "share your hamlet" comment; returns its comment id. */
  createShareThread: (postId: string) => Promise<string>;
};

const PENDING = 'pending';
/** A post-creation lock left by a crashed call expires, so the next cron or install retries. */
const LOCK_SECONDS = 120;

export const DAILY_FLAIR = 'Daily';

/** The id of the subreddit's Daily post flair, if a moderator (or Hamlet) already made one. */
export const findDailyFlair = (templates: readonly { id: string; text: string }[]): string | undefined =>
  templates.find((t) => t.text.trim().toLowerCase() === DAILY_FLAIR.toLowerCase())?.id;

export const postTitle = (day: number, rule: RuleId): string => `Hamlet #${day} · ${RULES[rule].name}`;

const submitForDay = async (deps: PostDeps, day: number): Promise<string> => {
  const record = await getPuzzleRecord(deps.store, day);
  const post = await deps.submit(postTitle(day, record.rule));
  await deps.store.set(postDayKey(post.id), String(day));
  await preparePost(deps, post.id);
  return post.id;
};

/** Score comments must reply to a pinned app comment (Devvit rules), so each post gets one. */
export const getShareThread = async (
  deps: Pick<PostDeps, 'store' | 'createShareThread'>,
  postId: string
): Promise<string> => {
  const existing = await deps.store.get(shareThreadKey(postId));
  if (existing) return existing;
  const created = await deps.createShareThread(postId);
  await deps.store.set(shareThreadKey(postId), created, { nx: true });
  return (await deps.store.get(shareThreadKey(postId))) ?? created;
};

/** Pinning, flair and the share thread are best-effort: a failure must never cost the day its post. */
const preparePost = async (deps: PostDeps, postId: string): Promise<void> => {
  try {
    await deps.pin(postId);
  } catch (error) {
    console.warn(`Could not pin ${postId}`, error);
  }
  try {
    await deps.flair(postId);
  } catch (error) {
    console.warn(`Could not flair ${postId}`, error);
  }
  try {
    await getShareThread(deps, postId);
  } catch (error) {
    console.warn(`Could not open the share thread on ${postId}`, error);
  }
};

/** Creates the day's post exactly once (cron, install trigger). */
export const ensureDailyPost = async (
  deps: PostDeps,
  day: number
): Promise<{ postId: string; created: boolean }> => {
  const key = dayPostKey(day);
  const existing = await deps.store.get(key);
  if (existing === PENDING) return { postId: '', created: false };
  if (existing) return { postId: existing, created: false };
  const won = await deps.store.set(key, PENDING, {
    nx: true,
    expiration: new Date(Date.now() + LOCK_SECONDS * 1000),
  });
  if (!won) {
    const current = await deps.store.get(key);
    return { postId: current && current !== PENDING ? current : '', created: false };
  }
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

/** A post was deleted: remove everything Hamlet stored about it. */
export const forgetPost = async (store: Store, postId: string): Promise<void> => {
  const day = await store.get(postDayKey(postId));
  await store.del(postDayKey(postId), shareThreadKey(postId));
  if (day && (await store.get(dayPostKey(Number(day)))) === postId) {
    await store.del(dayPostKey(Number(day)));
  }
};
