import { describe, expect, it, vi } from 'vitest';
import type { ClaimResponse, GameStateResponse } from '../../shared/api';
import { loadWithClaim } from './loadGame';
import { readPendingTown, savePendingTown } from './pendingTown';
import type { KeyValueStorage } from './pendingTown';

const fakeStorage = (): KeyValueStorage => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
};

const state = (over: Partial<GameStateResponse> = {}): GameStateResponse => ({
  day: 4, isToday: true, loggedIn: true, username: 'a', terrain: [], rule: 'harvest', totalTiles: 15,
  placements: [], revealed: [], score: 0, finished: false, streak: 0, playersToday: 0, ...over,
});

describe('loadWithClaim', () => {
  it('returns the state when nothing is pending', async () => {
    const claim = vi.fn();
    const s = await loadWithClaim({ getState: async () => state(), claim }, fakeStorage());
    expect(s).toEqual(state());
    expect(claim).not.toHaveBeenCalled();
  });

  it('claims a pending town after login and clears it', async () => {
    const storage = fakeStorage();
    savePendingTown(storage, 4, [1, 2, 3]);
    const claimed = state({ placements: [1, 2, 3], finished: true });
    const claim = vi.fn(async (): Promise<ClaimResponse> => ({ ok: true, state: claimed }));
    expect(await loadWithClaim({ getState: async () => state(), claim }, storage)).toEqual(claimed);
    expect(readPendingTown(storage, 4)).toBeNull();
  });

  it('still loads the game when the claim fails, keeping the town for next time', async () => {
    const storage = fakeStorage();
    savePendingTown(storage, 4, [1, 2, 3]);
    const claim = vi.fn(async (): Promise<ClaimResponse> => {
      throw new Error('offline');
    });
    expect(await loadWithClaim({ getState: async () => state(), claim }, storage)).toEqual(state());
    expect(readPendingTown(storage, 4)).toEqual([1, 2, 3]);
  });

  it('never claims for logged-out players or players who already started', async () => {
    const storage = fakeStorage();
    savePendingTown(storage, 4, [1, 2, 3]);
    const claim = vi.fn();
    await loadWithClaim({ getState: async () => state({ loggedIn: false }), claim }, storage);
    await loadWithClaim({ getState: async () => state({ placements: [5] }), claim }, storage);
    expect(claim).not.toHaveBeenCalled();
  });
});
