import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { context, navigateTo, showToast } from '../lib/platform';

type JoinState = 'loading' | 'member' | 'idle' | 'busy' | 'joined';

/**
 * "Join r/…" on the results card. Devvit rules: a separate, clearly labelled action that the
 * player taps themselves, never required to keep playing. If Reddit doesn't subscribe them
 * (an unapproved app can only subscribe its owner), the subreddit opens so they can join there.
 */
export const JoinButton = () => {
  const name = context.subredditName;
  const [state, setState] = useState<JoinState>('loading');

  useEffect(() => {
    let live = true;
    api
      .community()
      .then((res) => {
        if (live) setState(res.joined ? 'member' : 'idle');
      })
      .catch(() => {
        if (live) setState('idle');
      });
    return () => {
      live = false;
    };
  }, []);

  if (!name || state === 'loading' || state === 'member') return null;

  const join = async () => {
    setState('busy');
    try {
      const res = await api.join();
      if (res.joined) {
        setState('joined');
        showToast(`You joined r/${name}. See you tomorrow!`);
        return;
      }
    } catch {
      // fall through: let the player join from the subreddit itself
    }
    setState('idle');
    showToast(`Opening r/${name}. Tap Join there.`);
    navigateTo(`https://www.reddit.com/r/${name}`);
  };

  return (
    <button type="button" className="btn-quiet w-full" disabled={state !== 'idle'} onClick={() => void join()}>
      {state === 'joined' ? `Joined r/${name} ✓` : state === 'busy' ? 'Joining…' : `Join r/${name}`}
    </button>
  );
};
