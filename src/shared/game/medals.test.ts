import { expect, it } from 'vitest';
import { BALANCE } from './balance';
import { medalFor } from './medals';

const M = BALANCE.medals;
const MAYOR = 1000;
const at = (share: number) => Math.round(share * MAYOR);

it('awards medals by share of the Mayor score', () => {
  expect(medalFor(at(M.bronze) - 1, MAYOR)).toBe('none');
  expect(medalFor(at(M.bronze), MAYOR)).toBe('bronze');
  expect(medalFor(at(M.silver) - 1, MAYOR)).toBe('bronze');
  expect(medalFor(at(M.silver), MAYOR)).toBe('silver');
  expect(medalFor(at(M.gold), MAYOR)).toBe('gold');
  expect(medalFor(MAYOR, MAYOR)).toBe('mayor');
  expect(medalFor(MAYOR + 200, MAYOR)).toBe('mayor');
  expect(medalFor(0, 0)).toBe('mayor');
});
