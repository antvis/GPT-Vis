import { describe, expect, it } from 'vitest';
import { addSafe, getNumberPrecision, subtractSafe } from '../../src/util/number-precision';

describe('number precision', () => {
  it.each([
    [2024, 0],
    [-0.125, 3],
    [1.23e-8, 10],
    [0.1234567890123456, 16],
  ])('reads the decimal places of %s without normalizing input digits', (value, places) => {
    expect(getNumberPrecision(value)).toBe(places);
  });

  it('uses the operands rather than a fixed number of significant digits', () => {
    expect(addSafe(0.1, 0.2)).toBe(0.3);
    expect(subtractSafe(0.3, 0.1)).toBe(0.2);
    expect(subtractSafe(1_000_000.1, 1_000_000)).toBe(0.1);
    expect(addSafe(1e-8, 2e-8)).toBe(3e-8);
    expect(addSafe(1e15, 1)).toBe(1_000_000_000_000_001);
    expect(addSafe(0.1234567890123456, 0)).toBe(0.1234567890123456);
  });

  it('preserves numbers beyond the supported decimal rounding range', () => {
    expect(addSafe(1e-120, 1e-120)).toBe(2e-120);
    expect(subtractSafe(Number.MAX_VALUE, -Number.MAX_VALUE)).toBe(Infinity);
  });
});
