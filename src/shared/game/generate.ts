import { BALANCE } from './balance';
import { CELL_COUNT, neighbors } from './grid';
import { mulberry32, seedFor } from './rng';
import { RULES, RULE_IDS } from './rulesOfDay';
import { TILE_KINDS } from './types';
import type { Puzzle, RuleId, TerrainKind, TileKind } from './types';

type Rng = () => number;

const shuffle = <T>(items: readonly T[], rng: Rng): T[] => {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a === undefined || b === undefined) continue;
    out[i] = b;
    out[j] = a;
  }
  return out;
};

const intBetween = (rng: Rng, min: number, max: number): number =>
  min + Math.floor(rng() * (max - min + 1));

/** Rules rotate in shuffled blocks of 12 days, never repeating across a block boundary. */
const ruleBlock = (block: number): RuleId[] => {
  const order = shuffle(RULE_IDS, mulberry32(seedFor(block, 'rules')));
  if (block > 0) {
    const previous = shuffle(RULE_IDS, mulberry32(seedFor(block - 1, 'rules')));
    const first = order[0];
    const second = order[1];
    if (first !== undefined && second !== undefined && first === previous[previous.length - 1]) {
      order[0] = second;
      order[1] = first;
    }
  }
  return order;
};

const ruleFor = (day: number): RuleId => {
  const index = Math.max(0, day - 1);
  const block = ruleBlock(Math.floor(index / RULE_IDS.length));
  return block[index % RULE_IDS.length] ?? 'market_day';
};

const isConnected = (blocked: Set<number>): boolean => {
  const open: number[] = [];
  for (let i = 0; i < CELL_COUNT; i++) if (!blocked.has(i)) open.push(i);
  const start = open[0];
  if (start === undefined) return false;
  const seen = new Set<number>([start]);
  const queue = [start];
  for (let cell = queue.shift(); cell !== undefined; cell = queue.shift()) {
    for (const n of neighbors(cell)) {
      if (!blocked.has(n) && !seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }
  return seen.size === open.length;
};

const terrainFor = (day: number, rule: RuleId): Puzzle['terrain'] => {
  const rng = mulberry32(seedFor(day, 'terrain'));
  const [min, max] = BALANCE.terrainCount;
  const needsPond = RULES[rule].needsPond;
  const count = Math.max(intBetween(rng, min, max), needsPond ? 1 : 0);
  const allCells = Array.from({ length: CELL_COUNT }, (_, i) => i);

  for (let attempt = 0; attempt < 50; attempt++) {
    const cells = shuffle(allCells, rng).slice(0, count);
    if (!isConnected(new Set(cells))) continue;
    return cells.map((cell, i) => {
      const kind: TerrainKind =
        (needsPond && i === 0) || rng() < BALANCE.pondChance ? 'pond' : 'rock';
      return { cell, kind };
    });
  }
  return needsPond ? [{ cell: 0, kind: 'pond' }] : [];
};

const tilesFor = (day: number): TileKind[] => {
  const rng = mulberry32(seedFor(day, 'tiles'));
  const counts = new Map<TileKind, number>(
    TILE_KINDS.map((k) => [k, BALANCE.tileCounts[k][0]])
  );
  const total = (): number => [...counts.values()].reduce((a, b) => a + b, 0);

  while (total() < BALANCE.tilesPerDay) {
    const open = TILE_KINDS.filter((k) => (counts.get(k) ?? 0) < BALANCE.tileCounts[k][1]);
    const weightSum = open.reduce((s, k) => s + BALANCE.tileWeights[k], 0);
    let pick = rng() * weightSum;
    const chosen = open.find((k) => (pick -= BALANCE.tileWeights[k]) < 0) ?? open[open.length - 1];
    if (chosen === undefined) break;
    counts.set(chosen, (counts.get(chosen) ?? 0) + 1);
  }

  const tiles: TileKind[] = [];
  for (const kind of TILE_KINDS) {
    for (let i = 0; i < (counts.get(kind) ?? 0); i++) tiles.push(kind);
  }
  return shuffle(tiles, rng);
};

/** Builds the puzzle for a day. Pure and deterministic. */
export const generatePuzzle = (day: number): Puzzle => {
  const rule = ruleFor(day);
  return { day, terrain: terrainFor(day, rule), tiles: tilesFor(day), rule };
};
