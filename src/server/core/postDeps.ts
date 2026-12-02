import { context, reddit } from '@devvit/web/server';
import { DAILY_FLAIR, findDailyFlair } from './posts';
import type { PostDeps } from './posts';
import { appStore } from './store';

export const isPostId = (id: string): id is `t3_${string}` => id.startsWith('t3_');
export const isCommentId = (id: string): id is `t1_${string}` => id.startsWith('t1_');

const SHARE_THREAD_TEXT = [
  '**Share your hamlet here!**',
  '',
  'Finish today’s town, then tap **Share my town** in the game to reply to this comment with your emoji map. Strategy tips welcome too.',
].join('\n');

export const postDeps: PostDeps = {
  store: appStore,
  submit: async (title) => {
    const post = await reddit.submitCustomPost({ title });
    return { id: post.id };
  },
  pin: async (postId) => {
    if (!isPostId(postId)) throw new Error(`Not a post id: ${postId}`);
    const post = await reddit.getPostById(postId);
    await post.sticky(1);
  },
  flair: async (postId) => {
    if (!isPostId(postId)) throw new Error(`Not a post id: ${postId}`);
    const { subredditName } = context;
    if (!subredditName) throw new Error('No subreddit in context');
    const templates = await reddit.getPostFlairTemplates(subredditName);
    const flairTemplateId =
      findDailyFlair(templates) ??
      (
        await reddit.createPostFlairTemplate({
          subredditName,
          text: DAILY_FLAIR,
          modOnly: true,
          backgroundColor: '#5f8a43',
          textColor: 'light',
        })
      ).id;
    await reddit.setPostFlair({ subredditName, postId, flairTemplateId });
  },
  createShareThread: async (postId) => {
    if (!isPostId(postId)) throw new Error(`Not a post id: ${postId}`);
    const comment = await reddit.submitComment({ id: postId, text: SHARE_THREAD_TEXT, runAs: 'APP' });
    await comment.distinguish(true);
    return comment.id;
  },
};
