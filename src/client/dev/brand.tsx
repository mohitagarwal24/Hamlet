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

const SHOWCASE_DAY = 3;
const puzzle = generatePuzzle(SHOWCASE_DAY);
const town = solveMayor(puzzle);

const PARCHMENT = 'radial-gradient(120% 90% at 30% 0%, #f8efd9 40%, #e8d9b8 100%)';
const MEADOW = 'radial-gradient(90% 90% at 50% 35%, #9cc678 0%, #7fae5c 70%, #6a9a4c 100%)';
const INK = '#3b2f22';

export const Frame = ({ id, w, h, style, children }: { id: string; w: number; h: number; style?: CSSProperties; children: ReactNode }) => (
  <section style={{ margin: 24 }}>
    <p style={{ font: '12px sans-serif', color: '#777' }}>
      {id} — {w}×{h}
    </p>
    <div id={id} style={{ width: w, height: h, position: 'relative', overflow: 'hidden', ...style }}>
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

export const Featuring = () => (
  <div style={{ width: 960, height: 540, background: PARCHMENT, display: 'flex', alignItems: 'center', gap: 48, padding: '0 64px' }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
      <Wordmark size={96} />
      <p style={{ fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: 26, color: '#6b5b47', lineHeight: 1.25, margin: 0 }}>
        Same plot. Same 15 tiles.
        <br />
        Build the best village.
      </p>
    </div>
    <div style={{ transform: 'rotate(-3deg)' }}>
      <MiniBoard terrain={puzzle.terrain} placements={town.placements} tiles={puzzle.tiles} size={400} label="A finished hamlet" />
    </div>
  </div>
);

export const Tile = () => (
  <div style={{ width: 540, height: 540, background: PARCHMENT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
    <MiniBoard terrain={puzzle.terrain} placements={town.placements} tiles={puzzle.tiles} size={380} label="A finished hamlet" />
    <Wordmark size={64} />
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
    <Frame id="catalog-icon" w={512} h={512}>
      <Icon size={512} />
    </Frame>
    <Frame id="catalog-featuring" w={960} h={540}>
      <Featuring />
    </Frame>
    <Frame id="catalog-tile" w={540} h={540}>
      <Tile />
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
