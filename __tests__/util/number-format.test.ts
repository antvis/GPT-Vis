import { describe, expect, it } from 'vitest';
import { formatCompactNumber } from '../../src/util/number-format';

describe('formatCompactNumber', () => {
  it.each([
    [0, '0'],
    [0.125, '0.125'],
    [-0.375, '−0.375'],
    [0.000123456, '0.0001235'],
    [1, '1'],
    [999.95, '1k'],
    [1_234.23, '1.234k'],
    [12_345_678, '12.35M'],
    [-1_250_000_000, '−1.25G'],
    [1e12, '1T'],
    [1e15, '1P'],
    ['12345678', '12345678'],
    ['Search: 39.4%', 'Search: 39.4%'],
  ])('formats %s as %s', (value, expected) => {
    expect(formatCompactNumber(value)).toBe(expected);
  });
});
