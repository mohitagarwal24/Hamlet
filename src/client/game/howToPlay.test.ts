import { describe, expect, it } from 'vitest';
import { BALANCE } from '../../shared/game/balance';
import { RULES } from '../../shared/game/rulesOfDay';
import { TILE_INFO } from '../../shared/game/tiles';
import { TILE_KINDS } from '../../shared/game/types';
import { howToPlay } from './howToPlay';

describe('howToPlay', () => {
  const help = howToPlay('market_day');

  it('explains the loop in three short steps', () => {
    expect(help.steps).toHaveLength(3);
    expect(help.steps.join(' ')).toMatch(/no undo/i);
    // Scoring only counts the four orthogonal neighbours, and players asked whether diagonals count.
    expect(help.steps.join(' ')).toMatch(/up, down, left or right, not diagonal/i);
    for (const step of help.steps) expect(step.length).toBeLessThanOrEqual(80);
  });

  it('lists every tile with the same scoring line the game uses', () => {
    expect(help.tiles.map((t) => t.kind)).toEqual([...TILE_KINDS]);
    for (const t of help.tiles) expect(t.rule).toBe(TILE_INFO[t.kind].rule);
  });

  it("shows today's rule", () => {
    expect(help.rule).toEqual({ name: RULES.market_day.name, description: RULES.market_day.description });
  });

  it('derives the medal thresholds from the balance settings', () => {
    const pct = (x: number) => `${Math.round(x * 100)}%`;
    expect(help.medals).toContain(`Bronze ${pct(BALANCE.medals.bronze)}`);
    expect(help.medals).toContain(`Silver ${pct(BALANCE.medals.silver)}`);
    expect(help.medals).toContain(`Gold ${pct(BALANCE.medals.gold)}`);
  });

  it('asks players not to reveal the tile order', () => {
    expect(help.noSpoilers).toMatch(/tile order/i);
  });
});
