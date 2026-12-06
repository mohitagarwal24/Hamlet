import { joinedKey, RETENTION_SECONDS } from './keys';
import type { Store } from './store';

/** '1': Reddit subscribed them. 'opened': we sent them to the subreddit to tap Join there. */
export const hasJoined = async (store: Store, userId: string): Promise<boolean> => {
  const value = await store.get(joinedKey(userId));
  return value === '1' || value === 'opened';
};

/**
 * Subscribes the player to this subreddit after they tapped Join (Devvit user action).
 * Until Reddit approves the app, only the owner's subscribe goes through; anyone else
 * gets `false`, and the game opens the subreddit so they can join there. Devvit can't tell an app
 * whether someone is a member, so that tap is remembered too, and the button shows them as joined.
 */
export const joinSubreddit = async (store: Store, userId: string, subscribe: () => Promise<void>): Promise<boolean> => {
  const expiration = new Date(Date.now() + RETENTION_SECONDS * 1000);
  try {
    await subscribe();
  } catch (error) {
    console.warn('Could not subscribe the player', error);
    await store.set(joinedKey(userId), 'opened', { expiration });
    return false;
  }
  await store.set(joinedKey(userId), '1', { expiration });
  return true;
};
