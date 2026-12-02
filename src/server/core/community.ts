import { joinedKey, RETENTION_SECONDS } from './keys';
import type { Store } from './store';

export const hasJoined = async (store: Store, userId: string): Promise<boolean> =>
  (await store.get(joinedKey(userId))) === '1';

/**
 * Subscribes the player to this subreddit after they tapped Join (Devvit user action).
 * Until Reddit approves the app, only the owner's subscribe goes through; anyone else
 * gets `false`, and the game opens the subreddit so they can join there.
 */
export const joinSubreddit = async (store: Store, userId: string, subscribe: () => Promise<void>): Promise<boolean> => {
  try {
    await subscribe();
  } catch (error) {
    console.warn('Could not subscribe the player', error);
    return false;
  }
  await store.set(joinedKey(userId), '1', { expiration: new Date(Date.now() + RETENTION_SECONDS * 1000) });
  return true;
};
