export type TileKind = 'cottage' | 'tree' | 'field' | 'mill' | 'well' | 'market';
export type TerrainKind = 'rock' | 'pond';
export type Cell = TileKind | TerrainKind | null;
export type Board = Cell[];

export type RuleId =
  | 'market_day'
  | 'spring_bloom'
  | 'harvest'
  | 'drought'
  | 'quiet_hours'
  | 'fishing_day'
  | 'close_knit'
  | 'old_forest'
  | 'lantern_night'
  | 'crossroads'
  | 'woodcutters'
  | 'pilgrims';

export type Puzzle = {
  day: number;
  terrain: { cell: number; kind: TerrainKind }[];
  tiles: TileKind[];
  rule: RuleId;
};

export type PuzzleRecord = Puzzle & {
  mayor: { score: number; placements: number[] };
};

export type Medal = 'none' | 'bronze' | 'silver' | 'gold' | 'mayor';

export const TILE_KINDS: readonly TileKind[] = [
  'cottage',
  'tree',
  'field',
  'mill',
  'well',
  'market',
];

export const isTileKind = (c: Cell): c is TileKind =>
  c !== null && (TILE_KINDS as readonly string[]).includes(c);

export const isTerrain = (c: Cell): c is TerrainKind =>
  c === 'rock' || c === 'pond';
