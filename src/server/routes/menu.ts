import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { dayNumberFor } from '../core/days';
import { postDeps } from '../core/postDeps';
import { createPostForDay } from '../core/posts';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const { postId } = await createPostForDay(postDeps, dayNumberFor(new Date()));
    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${postId.replace(/^t3_/, '')}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>({ showToast: 'Failed to create the Hamlet post' }, 400);
  }
});
