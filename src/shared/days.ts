const DAY_MS = 24 * 60 * 60 * 1000;

/** Day 1 is 2026-11-30 (UTC). Days roll over at 00:00 UTC. */
export const LAUNCH_DATE_UTC = Date.UTC(2026, 10, 30);

export const dayNumberFor = (now: Date): number =>
  Math.max(1, Math.floor((now.getTime() - LAUNCH_DATE_UTC) / DAY_MS) + 1);

export const nextDayStartsAt = (now: Date): Date =>
  new Date((Math.floor(now.getTime() / DAY_MS) + 1) * DAY_MS);
