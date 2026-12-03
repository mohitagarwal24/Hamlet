import { padBuckets } from './chartBuckets';
import type { Bucket } from './chartBuckets';

type HistogramProps = { buckets: Bucket[]; yours: number };

export const Histogram = ({ buckets: raw, yours }: HistogramProps) => {
  const buckets = padBuckets(raw);
  const max = Math.max(1, ...buckets.map((b) => b.count));
  const first = buckets[0];
  const last = buckets[buckets.length - 1];
  if (!first || !last) return null;
  return (
    <figure className="w-full" aria-label="How everyone scored today">
      <div className="flex h-[56px] items-end gap-[3px]">
        {buckets.map((b) => {
          const mine = b.bucket === yours;
          return (
            <div
              key={b.bucket}
              className="relative flex-1 rounded-t-[4px]"
              title={`${b.bucket}–${b.bucket + 4}: ${b.count}`}
              style={{
                height: `${Math.max(6, (b.count / max) * 100)}%`,
                background: mine ? 'var(--accent)' : 'var(--line)',
              }}
            >
              {mine && (
                <span className="absolute -top-[18px] left-1/2 -translate-x-1/2 text-[10px] font-extrabold" style={{ color: 'var(--accent)' }}>
                  you
                </span>
              )}
            </div>
          );
        })}
      </div>
      <figcaption className="mt-1 flex justify-between text-[11px] font-bold" style={{ color: 'var(--ink-soft)' }}>
        <span>{first.bucket}</span>
        <span>today’s scores</span>
        <span>{last.bucket + 4}</span>
      </figcaption>
    </figure>
  );
};
