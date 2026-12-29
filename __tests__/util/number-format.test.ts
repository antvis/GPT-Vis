import { describe, expect, it } from 'vitest';
import {
  formatCompactNumber,
  formatCoordinate,
  getAxisFormatter,
  getTooltipFormatter,
  resolveNumberFormatter,
} from '../../src/util/number-format';

describe('formatCompactNumber', () => {
  it.each([
    [0, '0'],
    [0.125, '0.125'],
    [-0.375, '−0.375'],
    [0.000123456, '0.0001235'],
    [1, '1'],
    [2.0758, '2.08'],
    [999.95, '999.95'],
    [1_234.23, '1.23K'],
    [12_345_678, '12.35M'],
    [-1_250_000_000, '−1.25B'],
    [71_154_055_238, '71.15B'],
    [1e12, '1T'],
    [1e15, '1,000T'],
    [-0, '0'],
    ['12345678', '12345678'],
    ['Search: 39.4%', 'Search: 39.4%'],
  ])('formats %s as %s', (value, expected) => {
    expect(formatCompactNumber(value)).toBe(expected);
    expect(formatCompactNumber(value, 'en-US')).toBe(expected);
  });

  it('uses grouping below the Chinese compact threshold and keeps tiny fractions', () => {
    expect(formatCompactNumber(1234, 'zh-CN')).toBe('1,234');
    expect(formatCompactNumber(12345, 'zh-CN')).toBe('1.23万');
    expect(formatCompactNumber(71_154_055_238, 'zh-CN')).toBe('711.54亿');
    expect(formatCompactNumber(1e12, 'zh-CN')).toBe('1万亿');
    expect(formatCompactNumber(1.23456e-10, 'zh-CN')).toBe('0.0000000001235');
  });
});

describe('formatCoordinate', () => {
  it.each([
    [1.7058823529411766, '1.7059'],
    [5.760000000000001, '5.76'],
    [2024, '2024'],
    [1.23456e-7, '0.0000001235'],
    [-0, '0'],
  ] as const)('formats computed %s as %s', (value, expected) => {
    expect(formatCoordinate(value)).toBe(expected);
  });
});

describe('component formats', () => {
  it('adds precision only for the tick set that needs it', () => {
    const axis = getAxisFormatter();
    expect([1_000_000, 1_001_000, 1_002_000].map(axis)).toEqual(['1M', '1.001M', '1.002M']);
    expect(axis(1_001_000)).toBe('1.001M');
    expect([0.12341, 0.12342].map(axis)).toEqual(['0.12341', '0.12342']);
    expect([1_001_000, 2_000_000].map(axis)).toEqual(['1M', '2M']);
    expect([1.01, 1.02].map(getAxisFormatter('.0f'))).toEqual(['1', '1']);
  });

  it('keeps full grouped values in tooltips and does not coerce text', () => {
    const full = getTooltipFormatter(undefined, 'zh-CN');
    expect(full(71_154_055_238)).toBe('71,154,055,238');
    expect(full(0.000000123456789)).toBe('0.000000123456789');
    expect(full(0.1234567890123456)).toBe('0.1234567890123456');
    expect(full('00123')).toBe('00123');
    expect(getTooltipFormatter({ format: '.2%' })(0.12345)).toBe('12.35%');
    expect(resolveNumberFormatter('.2%')?.('00123')).toBe('00123');
  });

  it.each(['', 'bad format', '1000d'])('falls back per component for %j', (format) => {
    expect(resolveNumberFormatter(format)).toBeUndefined();
    expect(getAxisFormatter(format)(12345)).toBe('12.35K');
    expect(getTooltipFormatter({ format })(12345)).toBe('12,345');
  });
});
