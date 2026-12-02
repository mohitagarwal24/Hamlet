// Frame timing for the catalog featuring video (dev-only, see reel.tsx). 30 frames per second.
export const INTRO = 18; // empty plot before the first tile
export const STEP = 16; // frames per tile
export const GHOST = 7; // frames the ghost preview shows before the tile drops
export const HOLD = 30; // finished town
export const OUTRO = 84; // end card
export const FADE = 16; // score fades out, then the end card fades in

export const reelLength = (tiles: number): number => INTRO + tiles * STEP + HOLD + OUTRO;
