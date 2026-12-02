export const puzzleKey = (day: number): string => `day:${day}:puzzle`;
export const dayPostKey = (day: number): string => `day:${day}:post`;
export const postDayKey = (postId: string): string => `post:${postId}:day`;
export const runKey = (day: number, userId: string): string => `day:${day}:run:${userId}`;
export const scoresKey = (day: number): string => `day:${day}:scores`;
export const statsKey = (userId: string): string => `user:${userId}:stats`;
export const sharedKey = (day: number, userId: string): string => `day:${day}:shared:${userId}`;
export const shareThreadKey = (postId: string): string => `post:${postId}:shareThread`;
/** Set when the player tapped Join and Reddit subscribed them (Reddit offers no way to check). */
export const joinedKey = (userId: string): string => `user:${userId}:joined`;

/** Player data (user ids, usernames) is kept at most 30 days, per the Devvit data rules. */
export const RETENTION_SECONDS = 30 * 24 * 60 * 60;
