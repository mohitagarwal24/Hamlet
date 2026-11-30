import type { JSX } from 'react';
import type { TerrainKind, TileKind } from '../../shared/game/types';

type ArtKind = TileKind | TerrainKind;

/** Base colours per tile: [face, edge]. The edge gives each tile a chunky bevelled look. */
const BASE: Record<ArtKind, [string, string]> = {
  cottage: ['#f6e3bd', '#d9b77d'],
  tree: ['#8cc46a', '#5f9447'],
  field: ['#f0cf6a', '#c9a23f'],
  mill: ['#e9dfcf', '#bfb19a'],
  well: ['#cfe3ec', '#93b3c2'],
  market: ['#f7d9cf', '#d6a594'],
  rock: ['#b9b3a8', '#8d877c'],
  pond: ['#7fc0dc', '#4f93b3'],
};

const Cottage = () => (
  <g>
    <rect x="26" y="46" width="48" height="30" rx="3" fill="#fff4dc" stroke="#7a5a3a" strokeWidth="3" />
    <path d="M20 50 L50 24 L80 50 Z" fill="#c8553d" stroke="#7a3426" strokeWidth="3" strokeLinejoin="round" />
    <rect x="44" y="58" width="12" height="18" rx="2" fill="#7a5a3a" />
    <rect x="31" y="54" width="9" height="9" rx="1.5" fill="#8fc7e0" stroke="#7a5a3a" strokeWidth="2" />
    <rect x="61" y="30" width="7" height="12" fill="#9a6b4a" stroke="#7a3426" strokeWidth="2" />
  </g>
);

const Tree = () => (
  <g>
    <rect x="45" y="56" width="10" height="22" rx="3" fill="#8a5a3a" />
    <circle cx="50" cy="42" r="21" fill="#3f7d3a" />
    <circle cx="38" cy="50" r="13" fill="#4c9046" />
    <circle cx="62" cy="49" r="13" fill="#367033" />
    <circle cx="44" cy="35" r="6" fill="#6fb35f" opacity="0.8" />
  </g>
);

const Field = () => (
  <g stroke="#a67c1f" strokeWidth="4" strokeLinecap="round">
    <path d="M22 70 L40 26" />
    <path d="M36 76 L54 30" />
    <path d="M50 78 L68 32" />
    <path d="M64 76 L80 36" />
    <g stroke="#7c9a2f" strokeWidth="3">
      <path d="M30 50 l-5 -4" />
      <path d="M46 52 l-5 -4" />
      <path d="M60 54 l-5 -4" />
    </g>
  </g>
);

const Mill = () => (
  <g>
    <path d="M38 78 L42 40 L58 40 L62 78 Z" fill="#f3ead9" stroke="#6b5a45" strokeWidth="3" strokeLinejoin="round" />
    <rect x="46" y="64" width="8" height="14" rx="2" fill="#6b5a45" />
    <g transform="rotate(20 50 38)" fill="#fff" stroke="#6b5a45" strokeWidth="2.5">
      <rect x="47" y="10" width="6" height="26" rx="2" />
      <rect x="47" y="40" width="6" height="26" rx="2" />
      <rect x="22" y="35" width="26" height="6" rx="2" />
      <rect x="52" y="35" width="26" height="6" rx="2" />
    </g>
    <circle cx="50" cy="38" r="4.5" fill="#6b5a45" />
  </g>
);

const Well = () => (
  <g>
    <rect x="31" y="28" width="4" height="30" fill="#7a5a3a" />
    <rect x="65" y="28" width="4" height="30" fill="#7a5a3a" />
    <path d="M24 32 L50 16 L76 32 Z" fill="#c8553d" stroke="#7a3426" strokeWidth="3" strokeLinejoin="round" />
    <ellipse cx="50" cy="62" rx="24" ry="13" fill="#9b958a" stroke="#5f5a51" strokeWidth="3" />
    <ellipse cx="50" cy="60" rx="15" ry="7" fill="#3f88b5" />
    <path d="M50 34 L50 52" stroke="#5f5a51" strokeWidth="2" />
    <rect x="46" y="50" width="8" height="7" rx="1.5" fill="#8a5a3a" />
  </g>
);

const Market = () => (
  <g>
    <rect x="26" y="46" width="48" height="30" rx="2" fill="#fff4dc" stroke="#7a5a3a" strokeWidth="3" />
    <path d="M20 46 L26 26 L74 26 L80 46 Z" fill="#fff" stroke="#8b2f24" strokeWidth="3" strokeLinejoin="round" />
    <path d="M32 26 L29 46 M44 26 L43 46 M56 26 L57 46 M68 26 L71 46" stroke="#c8553d" strokeWidth="7" />
    <path d="M20 46 Q26 54 32 46 Q38 54 44 46 Q50 54 56 46 Q62 54 68 46 Q74 54 80 46" fill="#c8553d" stroke="#8b2f24" strokeWidth="2.5" />
    <circle cx="38" cy="66" r="5" fill="#e08a2e" />
    <circle cx="50" cy="66" r="5" fill="#7fb34a" />
    <circle cx="62" cy="66" r="5" fill="#d94a3a" />
  </g>
);

const Rock = () => (
  <g>
    <path d="M22 70 L32 40 L52 28 L72 38 L80 66 L60 78 L36 78 Z" fill="#a39d92" stroke="#5f5a51" strokeWidth="3" strokeLinejoin="round" />
    <path d="M32 40 L48 52 L52 28 M48 52 L60 78 M48 52 L72 38" stroke="#7d776c" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
  </g>
);

const Pond = () => (
  <g>
    <ellipse cx="50" cy="54" rx="32" ry="22" fill="#3f88b5" stroke="#2c6a8f" strokeWidth="3" />
    <path d="M34 50 q8 -5 16 0 M52 60 q8 -5 16 0" stroke="#bfe3f2" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M70 34 l2 10 M76 36 l-2 10" stroke="#4c9046" strokeWidth="3" strokeLinecap="round" />
  </g>
);

const ART: Record<ArtKind, () => JSX.Element> = {
  cottage: Cottage,
  tree: Tree,
  field: Field,
  mill: Mill,
  well: Well,
  market: Market,
  rock: Rock,
  pond: Pond,
};

type TileArtProps = { kind: ArtKind; size?: number | string; ghost?: boolean; flat?: boolean };

export const TileArt = ({ kind, size = '100%', ghost = false, flat = false }: TileArtProps) => {
  const [face, edge] = BASE[kind];
  const Art = ART[kind];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      style={{ opacity: ghost ? 0.55 : 1, display: 'block' }}
    >
      {!flat && <rect x="3" y="8" width="94" height="90" rx="16" fill={edge} />}
      <rect x="3" y="3" width="94" height={flat ? 94 : 88} rx="16" fill={face} />
      <Art />
    </svg>
  );
};
