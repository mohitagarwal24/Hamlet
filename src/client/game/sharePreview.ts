import type { GameStateResponse, ResultsResponse } from '../../shared/api';
import { RULES } from '../../shared/game/rulesOfDay';
import { shareText } from '../../shared/game/share';
import { boardOf } from './gameState';

/** The exact reply "Share my town" will post, shown to the player before they confirm. */
export const sharePreview = (s: GameStateResponse, r: Pick<ResultsResponse, 'score' | 'medal'>): string =>
  shareText({
    username: s.username ?? 'you',
    day: s.day,
    score: r.score,
    medal: r.medal,
    board: boardOf(s),
    ruleName: RULES[s.rule].name,
  });
