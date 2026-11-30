import { describe, expect, it } from 'vitest';
import type { ResultsResponse } from '../../shared/api';
import { coachStep, formatCountdown, medalLabel, percentileLine } from './resultsCopy';

const results = (percentile: number | null): ResultsResponse => ({
  day: 1, score: 40, medal: 'silver', mayorScore: 50, mayorPlacements: [], players: 4,
  percentile, histogram: [], yourBucket: 40, streak: 1, bestStreak: 1, yourRank: 2,
  top: [], topTowns: [], tiles: [], nextDayStartsAt: '2026-12-01T00:00:00.000Z',
});

describe('percentileLine', () => {
  it('celebrates being the first player', () => {
    expect(percentileLine(results(null))).toBe("You're the first villager today!");
  });

  it('reports the share of villagers beaten', () => {
    expect(percentileLine(results(33))).toBe('You out-built 33% of villagers');
  });
});

describe('medalLabel', () => {
  it('names every medal', () => {
    expect(medalLabel('none')).toBe('');
    expect(medalLabel('bronze')).toBe('Bronze');
    expect(medalLabel('silver')).toBe('Silver');
    expect(medalLabel('gold')).toBe('Gold');
    expect(medalLabel('mayor')).toBe('Out-built the Mayor!');
  });
});

describe('formatCountdown', () => {
  it('formats hours, minutes and seconds', () => {
    expect(formatCountdown(3_723_000)).toBe('01:02:03');
    expect(formatCountdown(0)).toBe('00:00:00');
    expect(formatCountdown(-5000)).toBe('00:00:00');
  });
});

describe('coachStep', () => {
  it('walks a first-time player through preview and build', () => {
    expect(coachStep({ done: false, selected: false, placed: 0 })).toBe('tap');
    expect(coachStep({ done: false, selected: true, placed: 0 })).toBe('confirm');
    expect(coachStep({ done: false, selected: false, placed: 1 })).toBeNull();
  });

  it('stays hidden once done', () => {
    expect(coachStep({ done: true, selected: false, placed: 0 })).toBeNull();
  });
});
