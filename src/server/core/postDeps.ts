import { reddit } from '@devvit/web/server';
import type { PostDeps } from './posts';
import { appStore } from './store';

export const postDeps: PostDeps = {
  store: appStore,
  submit: async (title) => {
    const post = await reddit.submitCustomPost({ title });
    return { id: post.id };
  },
};
