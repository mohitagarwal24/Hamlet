import { SIZE } from './grid';
import type { Board, Cell, Medal } from './types';

const EMOJI: Record<string, string> = {
  cottage: '🏠',
  tree: '🌲',
  field: '🌾',
  mill: '⚙️',
  well: '💧',
  market: '🏪',
  rock: '🪨',
  pond: '🟦',
};

const MEDAL_EMOJI: Record<Medal, string> = { none: '', bronze: '🥉', silver: '🥈', gold: '🥇', mayor: '👑' };

const cellEmoji = (c: Cell): string => (c === null ? '⬜' : (EMOJI[c] ?? '⬜'));

/** Wordle-style comment text. Lines end with two spaces so Reddit markdown keeps the breaks. */
export const shareText = (a: {
  username: string;
  day: number;
  score: number;
  medal: Medal;
  board: Board;
  ruleName: string;
}): string => {
  const medal = MEDAL_EMOJI[a.medal];
  const title = `u/${a.username}'s hamlet · Day ${a.day} · ${a.score} pts${medal ? ` ${medal}` : ''}`;
  const rows: string[] = [];
  for (let r = 0; r < SIZE; r++) rows.push(a.board.slice(r * SIZE, r * SIZE + SIZE).map(cellEmoji).join(''));
  return [title, ...rows].map((line) => `${line}  `).join('\n') + `\nRule: ${a.ruleName}`;
};
