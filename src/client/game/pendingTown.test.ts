import { describe, expect, it } from 'vitest';
import { clearPendingTown, readPendingTown, savePendingTown } from './pendingTown';
import type { KeyValueStorage } from './pendingTown';

const fakeStorage = (): KeyValueStorage => {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
};

describe('pending town', () => {
  it('round-trips a finished town for its day', () => {
    const s = fakeStorage();
    savePendingTown(s, 4, [1, 2, 3]);
    expect(readPendingTown(s, 4)).toEqual([1, 2, 3]);
    expect(readPendingTown(s, 5)).toBeNull();
  });

  it('clears after claiming', () => {
    const s = fakeStorage();
    savePendingTown(s, 4, [1, 2, 3]);
    clearPendingTown(s, 4);
    expect(readPendingTown(s, 4)).toBeNull();
  });

  it('ignores corrupt data', () => {
    const s = fakeStorage();
    s.setItem('hamlet:pending:4', '{not json');
    expect(readPendingTown(s, 4)).toBeNull();
    s.setItem('hamlet:pending:4', '["a", 2]');
    expect(readPendingTown(s, 4)).toBeNull();
  });
});
