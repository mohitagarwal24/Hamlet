import { BALANCE, signed } from './balance';
import type { TileKind } from './types';

const B = BALANCE;

export const TILE_INFO: Record<TileKind, { name: string; rule: string }> = {
  cottage: {
    name: 'Cottage',
    rule: `${signed(B.cottage.perTree)} for each Tree next to it. ${signed(B.cottage.perMill)} for each Mill next to it.`,
  },
  tree: { name: 'Tree', rule: `${signed(B.tree.perTree)} for each Tree next to it.` },
  field: { name: 'Field', rule: `${signed(B.field.nextToMill)} if next to a Mill.` },
  mill: { name: 'Mill', rule: `${signed(B.mill.perField)} for each Field next to it.` },
  well: { name: 'Well', rule: `${signed(B.well.perCottage)} for each Cottage next to it.` },
  market: { name: 'Market', rule: `${signed(B.market.perKind)} for each different kind of tile next to it.` },
};
