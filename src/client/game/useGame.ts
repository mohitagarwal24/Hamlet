import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { api } from '../lib/api';
import { loadWithClaim } from './loadGame';
import { INITIAL_VIEW, gameReducer, localPlace, onCellTap } from './gameState';
import type { GameView } from './gameState';

export const useGame = () => {
  const [view, dispatch] = useReducer(gameReducer, INITIAL_VIEW);
  const [inspect, setInspect] = useState<number | null>(null);
  const pendingRef = useRef(false);
  const viewRef = useRef<GameView>(view);
  useLayoutEffect(() => {
    viewRef.current = view;
  }, [view]);

  const load = useCallback(async () => {
    try {
      dispatch({ type: 'loaded', state: await loadWithClaim(api, localStorage) });
    } catch {
      dispatch({ type: 'networkError', message: 'Could not load today’s hamlet.' });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const build = useCallback(async (cell: number) => {
    const s = viewRef.current.server;
    if (!s || pendingRef.current) return;
    pendingRef.current = true;
    dispatch({ type: 'placeStart' });
    try {
      if (!s.loggedIn) {
        dispatch({ type: 'placeDone', state: localPlace(s, cell) });
        return;
      }
      const res = await api.place({ cell, turn: s.placements.length });
      dispatch(res.ok ? { type: 'placeDone', state: res.state } : { type: 'placeFailed', state: res.state, reason: res.reason });
    } catch {
      dispatch({ type: 'networkError', message: 'Couldn’t reach Reddit. Tap Build to try again.' });
    } finally {
      pendingRef.current = false;
    }
  }, []);

  const tap = useCallback(
    (cell: number) => {
      const current = viewRef.current;
      const result = onCellTap({ ...current, pending: current.pending || pendingRef.current }, cell);
      setInspect(result.kind === 'inspect' ? cell : null);
      if (result.kind === 'select') dispatch({ type: 'select', cell });
      if (result.kind === 'build') void build(cell);
    },
    [build]
  );

  const buildSelected = useCallback(() => {
    const cell = viewRef.current.selected;
    if (cell !== null) void build(cell);
  }, [build]);

  return { view, tap, buildSelected, inspect, setInspect, reload: load };
};
