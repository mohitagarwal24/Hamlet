export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const key = (day: number): string => `hamlet:pending:${day}`;

/** Keeps a logged-out town across Reddit's login reload so it can be saved afterwards. */
export const savePendingTown = (s: KeyValueStorage, day: number, placements: number[]): void => {
  s.setItem(key(day), JSON.stringify(placements));
};

export const readPendingTown = (s: KeyValueStorage, day: number): number[] | null => {
  const raw = s.getItem(key(day));
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every((n) => typeof n === 'number')) return null;
    return parsed.filter((n): n is number => typeof n === 'number');
  } catch {
    return null;
  }
};

export const clearPendingTown = (s: KeyValueStorage, day: number): void => {
  s.removeItem(key(day));
};
