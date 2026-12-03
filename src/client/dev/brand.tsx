// Dev-only page used to export subreddit and app-catalog artwork (scripts/brand-assets.mjs).
// Never bundled into the Reddit build.
import '@fontsource-variable/fraunces';
import '@fontsource-variable/nunito';
import '../index.css';

import { StrictMode } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { generatePuzzle } from '../../shared/game/generate';
import { solveMayor } from '../../shared/game/mayor';
import type { TileKind } from '../../shared/game/types';
import { MiniBoard } from '../game/MiniBoard';
import { TileArt } from '../game/TileArt';
import { Reel, ReelScene } from './reel';
import { reelLength } from './reelTiming';

const SHOWCASE_DAY = 3;
const puzzle = generatePuzzle(SHOWCASE_DAY);
const town = solveMayor(puzzle);

const PARCHMENT = 'radial-gradient(120% 90% at 30% 0%, #f8efd9 40%, #e8d9b8 100%)';
const MEADOW = 'radial-gradient(90% 90% at 50% 35%, #9cc678 0%, #7fae5c 70%, #6a9a4c 100%)';
const INK = '#3b2f22';

type FrameProps = { id: string; w: number; h: number; frames?: number; style?: CSSProperties; children: ReactNode };

export const Frame = ({ id, w, h, frames, style, children }: FrameProps) => (
  <section style={{ margin: 24 }}>
    <p style={{ font: '12px sans-serif', color: '#777' }}>
      {id} — {w}×{h}
      {frames ? ` — ${frames} frames` : ''}
    </p>
    <div id={id} data-frames={frames} style={{ width: w, height: h, position: 'relative', overflow: 'hidden', ...style }}>
      {children}
    </div>
  </section>
);

export const Wordmark = ({ size, color = INK }: { size: number; color?: string }) => (
  <span className="font-display" style={{ fontSize: size, fontWeight: 700, lineHeight: 1, color, letterSpacing: '-0.01em' }}>
    Hamlet
  </span>
);

/** Circle-safe: Reddit shows community icons as circles, so the art stays in the middle. */
export const Icon = ({ size }: { size: number }) => (
  <div style={{ width: size, height: size, background: MEADOW, display: 'grid', placeItems: 'center' }}>
    <div style={{ position: 'relative', width: size * 0.5, height: size * 0.5 }}>
      <TileArt kind="cottage" />
      <div style={{ position: 'absolute', width: '50%', height: '50%', left: '-22%', bottom: '-6%' }}>
        <TileArt kind="tree" />
      </div>
      <div style={{ position: 'absolute', width: '44%', height: '44%', right: '-18%', bottom: '-4%' }}>
        <TileArt kind="well" />
      </div>
    </div>
  </div>
);

const KINDS: Record<string, TileKind> = { T: 'tree', C: 'cottage', F: 'field', M: 'mill', W: 'well', K: 'market' };

/**
 * Banners are a stretch of village board with a signpost in the middle. Reddit crops banners to
 * different shapes (subreddit header, mobile app, r/Devvit feedback card), always around the
 * centre, so the name sits on the sign and the tiles are decoration that can be cut anywhere.
 * Each layout row is one character per plot: T C F M W K = tile, "." = empty plot.
 */
const VillageBoard = ({ layout, tile, gap }: { layout: string[]; tile: number; gap: number }) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      gap,
      background: '#7fae5c',
    }}
  >
    {layout.map((row, r) => (
      <div key={r} style={{ display: 'flex', gap }}>
        {[...row].map((ch, c) => {
          const kind = KINDS[ch];
          return (
            <div
              key={c}
              style={{
                width: tile,
                height: tile,
                borderRadius: tile * 0.24,
                background: kind ? 'transparent' : '#9cc678',
                boxShadow: kind ? undefined : 'inset 0 3px 0 rgba(0,0,0,0.08), inset 0 -2px 0 #b2d690',
              }}
            >
              {kind && <TileArt kind={kind} />}
            </div>
          );
        })}
      </div>
    ))}
  </div>
);

const Signpost = ({ wordmark, tagline, padding }: { wordmark: number; tagline: number; padding: string }) => (
  <div
    style={{
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: wordmark * 0.08,
      padding,
      borderRadius: wordmark * 0.45,
      background: PARCHMENT,
      border: '2px solid #e2cfa4',
      boxShadow: '0 5px 0 #c9b384, 0 12px 28px rgba(40, 30, 10, 0.28)',
    }}
  >
    <Wordmark size={wordmark} />
    <span style={{ fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: tagline, color: '#6b5b47', whiteSpace: 'nowrap' }}>
      A new tiny village every day
    </span>
  </div>
);

/** Desktop banner, exported at 2160×256. The sign fits the middle ~75px, so it survives wide headers that crop top and bottom. */
export const Banner = () => (
  <div style={{ width: 1080, height: 128, position: 'relative', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
    <VillageBoard tile={50} gap={6} layout={['TC.FMT.......KCT.CT', 'CWCF.C.......T.CWMF']} />
    <Signpost wordmark={42} tagline={11.5} padding="3px 32px 5px" />
  </div>
);

/** Mobile banner, exported at 1600×480. The app crops the sides, so only the sign matters. */
export const MobileBanner = () => (
  <div style={{ width: 800, height: 240, position: 'relative', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
    <VillageBoard
      tile={50}
      gap={6}
      layout={['TC.F......K.CT', 'CWCM......CTW.', '.CTF......FMCK', 'TTC........FTC']}
    />
    <Signpost wordmark={64} tagline={16} padding="10px 44px 12px" />
  </div>
);

const REEL_FRAMES = reelLength(puzzle.tiles.length);

/** Shown when the featuring video can't autoplay: the video's last frame. */
export const Fallback = () => <ReelScene puzzle={puzzle} placements={town.placements} frame={REEL_FRAMES - 1} />;

/** Compact catalog tile: the app name is printed next to it, so the art carries the idea. */
export const Tile = () => (
  <div style={{ width: 560, height: 256, background: PARCHMENT, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
    <Wordmark size={72} />
    <div style={{ transform: 'rotate(-4deg)' }}>
      <MiniBoard terrain={puzzle.terrain} placements={town.placements} tiles={puzzle.tiles} size={204} label="A finished hamlet" />
    </div>
  </div>
);

export const Brand = () => (
  <main style={{ background: '#ddd', minHeight: '100%' }}>
    <Frame id="subreddit-icon" w={300} h={300}>
      <Icon size={300} />
    </Frame>
    <Frame id="subreddit-banner" w={1080} h={128}>
      <Banner />
    </Frame>
    <Frame id="subreddit-mobile-banner" w={800} h={240}>
      <MobileBanner />
    </Frame>
    <Frame id="catalog-icon" w={512} h={512}>
      <Icon size={512} />
    </Frame>
    <Frame id="catalog-fallback" w={1500} h={1000}>
      <Fallback />
    </Frame>
    <Frame id="catalog-tile" w={560} h={256}>
      <Tile />
    </Frame>
    <Frame id="catalog-video" w={1500} h={1000} frames={REEL_FRAMES}>
      <Reel puzzle={puzzle} placements={town.placements} />
    </Frame>
  </main>
);

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Brand />
    </StrictMode>
  );
}
