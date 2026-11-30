export const puzzleKey = (day: number): string => `day:${day}:puzzle`;
export const dayPostKey = (day: number): string => `day:${day}:post`;
export const postDayKey = (postId: string): string => `post:${postId}:day`;
export const runKey = (day: number, userId: string): string => `day:${day}:run:${userId}`;
export const scoresKey = (day: number): string => `day:${day}:scores`;
export const statsKey = (userId: string): string => `user:${userId}:stats`;
export const sharedKey = (day: number, userId: string): string => `day:${day}:shared:${userId}`;
