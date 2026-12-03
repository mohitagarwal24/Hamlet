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

const STRIP: TileKind[] = ['tree', 'cottage', 'field', 'mill', 'cottage', 'well', 'market', 'tree', 'cottage', 'field', 'tree'];

export const Banner = () => (
  <div style={{ width: 1080, height: 128, background: PARCHMENT, display: 'flex', alignItems: 'center', gap: 18, padding: '0 28px' }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
      <Wordmark size={44} />
      <span style={{ fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: 13, color: '#6b5b47' }}>
        A new tiny village every day
      </span>
    </div>
    <div style={{ display: 'flex', gap: 8, marginLeft: 'auto', padding: 10, borderRadius: 18, background: '#7fae5c', boxShadow: 'inset 0 -5px 0 #5f8a43' }}>
      {STRIP.map((k, i) => (
        <div key={i} style={{ width: 54, height: 54 }}>
          <TileArt kind={k} />
        </div>
      ))}
    </div>
  </div>
);

const Plot = ({ kinds, tilt, style }: { kinds: TileKind[]; tilt: number; style: CSSProperties }) => (
  <div
    style={{
      position: 'absolute',
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 52px)',
      gap: 6,
      padding: 8,
      borderRadius: 18,
      background: '#7fae5c',
      boxShadow: 'inset 0 -5px 0 #5f8a43',
      transform: `rotate(${tilt}deg)`,
      ...style,
    }}
  >
    {kinds.map((k, i) => (
      <div key={i} style={{ width: 52, height: 52 }}>
        <TileArt kind={k} />
      </div>
    ))}
  </div>
);

/**
 * Mobile banner, exported at 1600×480. The app crops the sides and puts the community
 * icon and buttons over the edges, so the name sits in the centre and the plots are decoration.
 */
export const MobileBanner = () => (
  <div style={{ width: 800, height: 240, background: PARCHMENT, position: 'relative', display: 'grid', placeItems: 'center' }}>
    <Plot kinds={['tree', 'cottage', 'field', 'mill']} tilt={-6} style={{ left: 36, top: 57 }} />
    <Plot kinds={['well', 'market', 'cottage', 'tree']} tilt={5} style={{ right: 36, top: 57 }} />
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <Wordmark size={64} />
      <span style={{ fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: 16, color: '#6b5b47' }}>
        A new tiny village every day
      </span>
    </div>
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
