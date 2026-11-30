import type { Medal } from '../../shared/game/types';

const COLORS: Record<Medal, [string, string]> = {
  none: ['#cbbfa7', '#9c8f77'],
  bronze: ['#d4894a', '#9a5a26'],
  silver: ['#d7dde2', '#8e9aa3'],
  gold: ['#f2c14e', '#b8861b'],
  mayor: ['#f2c14e', '#b8861b'],
};

export const MedalBadge = ({ medal, size = 64 }: { medal: Medal; size?: number }) => {
  const [face, rim] = COLORS[medal];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M18 2 L28 24 L22 28 L10 6 Z" fill="#c8553d" />
      <path d="M46 2 L36 24 L42 28 L54 6 Z" fill="#a23e2c" />
      <circle cx="32" cy="40" r="20" fill={rim} />
      <circle cx="32" cy="40" r="16" fill={face} />
      {medal === 'mayor' ? (
        <path d="M22 46 L22 36 L27 40 L32 32 L37 40 L42 36 L42 46 Z" fill={rim} />
      ) : (
        <path d="M32 30 l3 6.5 7 1 -5 5 1.2 7 -6.2 -3.3 -6.2 3.3 1.2 -7 -5 -5 7 -1 Z" fill={rim} opacity={medal === 'none' ? 0.5 : 1} />
      )}
    </svg>
  );
};
