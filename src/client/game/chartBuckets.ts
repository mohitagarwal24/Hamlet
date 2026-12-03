export type Bucket = { bucket: number; count: number };

/**
 * Pads a short histogram with empty buckets, alternating sides, so a day with one or two scores
 * shows a few slim bars instead of one bar filling the whole chart. Never goes below 0.
 */
export const padBuckets = (buckets: readonly Bucket[], min = 7, size = 5): Bucket[] => {
  const out = [...buckets];
  let before = true;
  while (out.length > 0 && out.length < min) {
    const first = out[0]?.bucket ?? 0;
    const last = out[out.length - 1]?.bucket ?? 0;
    if (before && first - size >= 0) out.unshift({ bucket: first - size, count: 0 });
    else out.push({ bucket: last + size, count: 0 });
    before = !before;
  }
  return out;
};
