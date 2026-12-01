import type { GameStateResponse } from '../../shared/api';
import type { HamletApi } from '../lib/httpApi';
import { clearPendingTown, readPendingTown } from './pendingTown';
import type { KeyValueStorage } from './pendingTown';

/**
 * Loads the game. A town finished while logged out is claimed once the player is logged in; if the
 * claim fails the game still loads and the town is kept to try again next time.
 */
export const loadWithClaim = async (
  api: Pick<HamletApi, 'getState' | 'claim'>,
  storage: KeyValueStorage
): Promise<GameStateResponse> => {
  const state = await api.getState();
  if (!state.loggedIn || state.placements.length > 0) return state;
  const pending = readPendingTown(storage, state.day);
  if (!pending) return state;
  try {
    const res = await api.claim({ placements: pending });
    clearPendingTown(storage, state.day);
    return res.state;
  } catch {
    return state;
  }
};
