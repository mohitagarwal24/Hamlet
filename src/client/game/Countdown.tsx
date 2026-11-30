import { useEffect, useState } from 'react';
import { formatCountdown } from './resultsCopy';

export const Countdown = ({ until }: { until: string }) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="font-display font-bold tabular-nums">{formatCountdown(Date.parse(until) - now)}</span>;
};
