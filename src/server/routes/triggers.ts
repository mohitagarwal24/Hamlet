import { Hono } from 'hono';
import type { OnAppInstallRequest, OnPostDeleteRequest, TriggerResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { dayNumberFor } from '../core/days';
import { postDeps } from '../core/postDeps';
import { ensureDailyPost, forgetPost } from '../core/posts';
import { appStore } from '../core/store';

export const triggers = new Hono();

triggers.post('/on-app-install', async (c) => {
  try {
    const input = await c.req.json<OnAppInstallRequest>();
    const { postId } = await ensureDailyPost(postDeps, dayNumberFor(new Date()));
    return c.json<TriggerResponse>(
      {
        status: 'success',
        message: `Hamlet post ${postId} ready in r/${context.subredditName} (trigger: ${input.type})`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<TriggerResponse>({ status: 'error', message: 'Failed to create post' }, 400);
  }
});

/** Devvit rules: when a post is deleted, delete what the app stored about it. */
triggers.post('/on-post-delete', async (c) => {
  try {
    const input = await c.req.json<OnPostDeleteRequest>();
    await forgetPost(appStore, input.postId);
    return c.json<TriggerResponse>({ status: 'success', message: `Forgot post ${input.postId}` }, 200);
  } catch (error) {
    console.error(`Error handling post delete: ${error}`);
    return c.json<TriggerResponse>({ status: 'error', message: 'Failed to handle post delete' }, 400);
  }
});
