/** Every tunable number in Hamlet lives here. Tuned by scripts/simulate.ts. */
export const BALANCE = {
  tilesPerDay: 15,
  cottage: { perTree: 2, perMill: -2 },
  tree: { perTree: 1 },
  field: { nextToMill: 3 },
  mill: { perField: 2 },
  well: { perCottage: 2 },
  market: { perKind: 2 },
  rules: {
    springBloomPerCottage: 1,
    harvestBonus: 2,
    fishingBonus: 3,
    closeKnitPerCottage: 1,
    oldForestBonus: 2,
    lanternRowBonus: 5,
    woodcuttersPerTree: 1,
    pilgrimsBonus: 4,
    doubleMultiplier: 2,
  },
  tileCounts: {
    cottage: [4, 6],
    tree: [3, 5],
    field: [1, 3],
    mill: [1, 2],
    well: [1, 2],
    market: [1, 2],
  },
  tileWeights: { cottage: 3, tree: 3, field: 2, mill: 1, well: 1, market: 1 },
  terrainCount: [0, 3],
  pondChance: 0.3,
  medals: { bronze: 0.5, silver: 0.7, gold: 0.85, mayor: 1 },
  mayorBeamWidth: 300,
} as const;

/** Formats a signed point value with a typographic minus, e.g. "+2" or "−2". */
export const signed = (n: number): string => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);
