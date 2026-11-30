import { describe, expect, it } from 'vitest';
import { RULE_IDS } from '../src/shared/game/rulesOfDay';
import { TILE_KINDS } from '../src/shared/game/types';
import { simulate } from './simulate';

const DAYS = Array.from({ length: 90 }, (_, i) => i + 1);

describe('balance targets over days 1–90', () => {
  const report = simulate(DAYS);

  it('a naive player averages 35–60 points', () => {
    expect(report.greedy.mean).toBeGreaterThanOrEqual(35);
    expect(report.greedy.mean).toBeLessThanOrEqual(60);
  });

  it('skill matters: the Mayor out-scores the naive player by at least 25%', () => {
    expect(report.mayor.mean / report.greedy.mean).toBeGreaterThanOrEqual(1.25);
  });

  it('a naive player usually lands in bronze or silver', () => {
    expect(report.ratioMedian).toBeGreaterThanOrEqual(0.55);
    expect(report.ratioMedian).toBeLessThanOrEqual(0.8);
  });

  it('no tile kind dominates the Mayor’s points', () => {
    for (const kind of TILE_KINDS) {
      expect(report.kindShare[kind], kind).toBeLessThanOrEqual(0.4);
    }
  });

  it('no rule of the day is broken', () => {
    for (const rule of RULE_IDS) {
      const r = report.perRule[rule];
      expect(r.days, rule).toBeGreaterThan(0);
      expect(r.mayorMean / report.mayor.mean, rule).toBeGreaterThanOrEqual(0.75);
      expect(r.mayorMean / report.mayor.mean, rule).toBeLessThanOrEqual(1.25);
    }
  });
}, 300_000);
