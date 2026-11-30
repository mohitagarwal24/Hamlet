import { describe, expect, it } from 'vitest';
import { parseBoard } from './board';
import { shareText } from './share';

const board = parseBoard(['C T F M W', 'K R P . .', '. . . . .', '. . . . .', '. . . . .']);

describe('shareText', () => {
  const text = shareText({ username: 'alice', day: 12, score: 52, medal: 'silver', board, ruleName: 'Market Day' });
  const lines = text.split('\n');

  it('has a title, a 5-row emoji grid and the rule', () => {
    expect(lines).toHaveLength(7);
    expect(lines[0]?.trimEnd()).toBe("u/alice's hamlet · Day 12 · 52 pts 🥈");
    expect(lines[1]?.trimEnd()).toBe('🏠🌲🌾⚙️💧');
    expect(lines[2]?.trimEnd()).toBe('🏪🪨🟦⬜⬜');
    expect(lines[6]).toBe('Rule: Market Day');
  });

  it('ends grid lines with two spaces so Reddit markdown keeps the line breaks', () => {
    for (const line of lines.slice(0, 6)) expect(line.endsWith('  ')).toBe(true);
  });

  it('omits the medal emoji when there is no medal', () => {
    const plain = shareText({ username: 'bob', day: 1, score: 10, medal: 'none', board, ruleName: 'Harvest' });
    expect(plain.split('\n')[0]?.trimEnd()).toBe("u/bob's hamlet · Day 1 · 10 pts");
  });
});
