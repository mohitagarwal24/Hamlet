import { BALANCE } from '../../shared/game/balance';
import { RULES } from '../../shared/game/rulesOfDay';
import { TILE_INFO } from '../../shared/game/tiles';
import { TILE_KINDS } from '../../shared/game/types';
import type { RuleId, TileKind } from '../../shared/game/types';

export type HowToPlay = {
  steps: string[];
  tiles: { kind: TileKind; name: string; rule: string }[];
  rule: { name: string; description: string };
  medals: string;
  noSpoilers: string;
};

const pct = (x: number): string => `${Math.round(x * 100)}%`;

/** The in-game help sheet, built from the same data the scoring uses so it can never disagree. */
export const howToPlay = (rule: RuleId): HowToPlay => {
  const m = BALANCE.medals;
  return {
    steps: [
      'Place the 15 tiles one at a time, in the order shown.',
      'Tap a square to preview its points. Tap again to build.',
      'There’s no undo. "Next to" means up, down, left or right, not diagonal.',
    ],
    tiles: TILE_KINDS.map((kind) => ({ kind, name: TILE_INFO[kind].name, rule: TILE_INFO[kind].rule })),
    rule: { name: RULES[rule].name, description: RULES[rule].description },
    medals: `Bronze ${pct(m.bronze)} · Silver ${pct(m.silver)} · Gold ${pct(m.gold)} of the Mayor’s score. Beat it to out-build the Mayor.`,
    noSpoilers: 'Everyone gets the same tile order, so please never reveal it.',
  };
};
