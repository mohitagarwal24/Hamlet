import { pathToFileURL } from 'node:url';
import { applyPlacements } from '../src/shared/game/board';
import { generatePuzzle } from '../src/shared/game/generate';
import { greedyPlay, solveMayor } from '../src/shared/game/mayor';
import { RULE_IDS } from '../src/shared/game/rulesOfDay';
import { scoreBoard } from '../src/shared/game/score';
import { TILE_KINDS, isTileKind } from '../src/shared/game/types';
import type { RuleId, TileKind } from '../src/shared/game/types';

export type Summary = { mean: number; median: number; min: number; max: number; stdev: number };
export type SimReport = {
  greedy: Summary;
  mayor: Summary;
  ratioMedian: number;
  kindShare: Record<TileKind, number>;
  perRule: Record<RuleId, { mayorMean: number; days: number }>;
};

const median = (xs: number[]): number => {
  const s = xs.slice().sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? (s[mid] ?? 0) : ((s[mid - 1] ?? 0) + (s[mid] ?? 0)) / 2;
};

const summarize = (xs: number[]): Summary => {
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  const variance = xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length;
  return { mean, median: median(xs), min: Math.min(...xs), max: Math.max(...xs), stdev: Math.sqrt(variance) };
};

export const simulate = (days: number[]): SimReport => {
  const greedyScores: number[] = [];
  const mayorScores: number[] = [];
  const ratios: number[] = [];
  const shareSums = Object.fromEntries(TILE_KINDS.map((k) => [k, 0])) as Record<TileKind, number>;
  const ruleTotals = new Map<RuleId, { sum: number; days: number }>();

  for (const day of days) {
    const p = generatePuzzle(day);
    const greedy = greedyPlay(p);
    const mayor = solveMayor(p);
    greedyScores.push(greedy.score);
    mayorScores.push(mayor.score);
    ratios.push(mayor.score > 0 ? greedy.score / mayor.score : 1);

    const board = applyPlacements(p, mayor.placements);
    const { perCell } = scoreBoard(board, p.rule);
    const cellTotal = perCell.reduce((a, b) => a + b, 0);
    if (cellTotal > 0) {
      board.forEach((c, i) => {
        if (isTileKind(c)) shareSums[c] += (perCell[i] ?? 0) / cellTotal;
      });
    }
    const r = ruleTotals.get(p.rule) ?? { sum: 0, days: 0 };
    ruleTotals.set(p.rule, { sum: r.sum + mayor.score, days: r.days + 1 });
  }

  const kindShare = Object.fromEntries(
    TILE_KINDS.map((k) => [k, shareSums[k] / days.length])
  ) as Record<TileKind, number>;
  const perRule = Object.fromEntries(
    RULE_IDS.map((id) => {
      const r = ruleTotals.get(id) ?? { sum: 0, days: 0 };
      return [id, { mayorMean: r.days ? r.sum / r.days : 0, days: r.days }];
    })
  ) as Record<RuleId, { mayorMean: number; days: number }>;

  return {
    greedy: summarize(greedyScores),
    mayor: summarize(mayorScores),
    ratioMedian: median(ratios),
    kindShare,
    perRule,
  };
};

const fmt = (n: number): string => n.toFixed(2);

const main = (): void => {
  const from = Number(process.argv[2] ?? 1);
  const to = Number(process.argv[3] ?? 90);
  const days = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const r = simulate(days);
  console.log(`Days ${from}–${to}`);
  console.table({ greedy: r.greedy, mayor: r.mayor });
  console.log(`mayor/greedy mean: ${fmt(r.mayor.mean / r.greedy.mean)}   median greedy/mayor: ${fmt(r.ratioMedian)}`);
  console.table(Object.fromEntries(Object.entries(r.kindShare).map(([k, v]) => [k, fmt(v)])));
  console.table(
    Object.fromEntries(
      Object.entries(r.perRule).map(([k, v]) => [k, { mayorMean: fmt(v.mayorMean), vsAll: fmt(v.mayorMean / r.mayor.mean), days: v.days }])
    )
  );
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
