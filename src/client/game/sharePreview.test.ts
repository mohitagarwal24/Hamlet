import { describe, expect, it } from 'vitest';
import type { GameStateResponse, ResultsResponse } from '../../shared/api';
import { RULES } from '../../shared/game/rulesOfDay';
import { sharePreview } from './sharePreview';

const s: GameStateResponse = {
  day: 7, isToday: true, loggedIn: true, username: 'alice', terrain: [{ cell: 4, kind: 'rock' }],
  rule: 'harvest', totalTiles: 15, placements: [0], revealed: ['cottage'], score: 0, finished: true,
  streak: 1, playersToday: 1,
};
const r = { score: 42, medal: 'gold' } as const satisfies Pick<ResultsResponse, 'score' | 'medal'>;

describe('sharePreview', () => {
  it('shows exactly the reply that will be posted from the player’s account', () => {
    const text = sharePreview(s, r);
    const lines = text.split('\n');
    expect(lines[0]?.trimEnd()).toBe("u/alice's hamlet · Day 7 · 42 pts 🥇");
    expect(lines[1]?.trimEnd()).toBe('🏠⬜⬜⬜🪨');
    expect(lines[6]).toBe(`Rule: ${RULES.harvest.name}`);
  });
});
