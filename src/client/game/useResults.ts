import { useEffect, useState } from 'react';
import type { GameStateResponse, ResultsResponse } from '../../shared/api';
import { api } from '../lib/api';

/** Loads results once a town is finished: saved results when logged in, a preview otherwise. */
export const useResults = (s: GameStateResponse | null) => {
  const [results, setResults] = useState<ResultsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const finished = s?.finished ?? false;
  const loggedIn = s?.loggedIn ?? false;
  const placements = s?.placements;

  useEffect(() => {
    if (!finished || !placements) return;
    let cancelled = false;
    const load = loggedIn ? api.getResults() : api.previewResults({ placements });
    load
      .then((r) => {
        if (!cancelled) setResults(r);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load today’s results.');
      });
    return () => {
      cancelled = true;
    };
  }, [finished, loggedIn, placements]);

  return { results, error };
};
