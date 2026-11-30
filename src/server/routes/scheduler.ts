import { Hono } from 'hono';
import { dayNumberFor } from '../core/days';
import { postDeps } from '../core/postDeps';
import { ensureDailyPost } from '../core/posts';

export const scheduler = new Hono();

scheduler.post('/daily-post', async (c) => {
  try {
    const day = dayNumberFor(new Date());
    const { postId, created } = await ensureDailyPost(postDeps, day);
    console.log(`daily-post: day ${day} post ${postId} created=${created}`);
  } catch (error) {
    console.error('daily-post failed', error);
  }
  return c.json({}, 200);
});
