import { BALANCE, signed } from './balance';
import type { RuleId } from './types';

const R = BALANCE.rules;

export const RULES: Record<RuleId, { name: string; description: string; needsPond: boolean }> = {
  market_day: { name: 'Market Day', description: 'Markets score double.', needsPond: false },
  spring_bloom: {
    name: 'Spring Bloom',
    description: `Trees ${signed(R.springBloomPerCottage)} for each Cottage next to them.`,
    needsPond: false,
  },
  harvest: { name: 'Harvest', description: `Every Field ${signed(R.harvestBonus)}.`, needsPond: false },
  drought: { name: 'Drought', description: 'Wells score double.', needsPond: false },
  quiet_hours: { name: 'Quiet Hours', description: "Mills don't bother Cottages today.", needsPond: false },
  fishing_day: {
    name: 'Fishing Day',
    description: `Cottages next to the Pond ${signed(R.fishingBonus)}.`,
    needsPond: true,
  },
  close_knit: {
    name: 'Close-knit',
    description: `Cottages ${signed(R.closeKnitPerCottage)} for each Cottage next to them.`,
    needsPond: false,
  },
  old_forest: {
    name: 'Old Forest',
    description: `Trees with no Cottage next to them ${signed(R.oldForestBonus)}.`,
    needsPond: false,
  },
  lantern_night: {
    name: 'Lantern Night',
    description: `${signed(R.lanternRowBonus)} for each completely filled row.`,
    needsPond: false,
  },
  crossroads: { name: 'Crossroads', description: 'The centre tile scores double.', needsPond: false },
  woodcutters: {
    name: 'Woodcutters',
    description: `Mills ${signed(R.woodcuttersPerTree)} for each Tree next to them.`,
    needsPond: false,
  },
  pilgrims: {
    name: 'Pilgrims',
    description: `Markets next to a Well ${signed(R.pilgrimsBonus)}.`,
    needsPond: false,
  },
};

export const RULE_IDS: readonly RuleId[] = [
  'market_day',
  'spring_bloom',
  'harvest',
  'drought',
  'quiet_hours',
  'fishing_day',
  'close_knit',
  'old_forest',
  'lantern_night',
  'crossroads',
  'woodcutters',
  'pilgrims',
];
