import { describe, expect, it } from 'vitest';
import { padBuckets } from './chartBuckets';

describe('padBuckets', () => {
  it('surrounds a single score with empty buckets on both sides', () => {
    expect(padBuckets([{ bucket: 45, count: 1 }]).map((b) => b.bucket)).toEqual([30, 35, 40, 45, 50, 55, 60]);
    expect(padBuckets([{ bucket: 45, count: 1 }]).filter((b) => b.count > 0)).toEqual([{ bucket: 45, count: 1 }]);
  });

  it('never adds buckets below zero', () => {
    expect(padBuckets([{ bucket: 5, count: 2 }]).map((b) => b.bucket)).toEqual([0, 5, 10, 15, 20, 25, 30]);
  });

  it('leaves wide histograms and empty ones alone', () => {
    const wide = [0, 5, 10, 15, 20, 25, 30, 35].map((bucket) => ({ bucket, count: 1 }));
    expect(padBuckets(wide)).toEqual(wide);
    expect(padBuckets([])).toEqual([]);
  });
});
