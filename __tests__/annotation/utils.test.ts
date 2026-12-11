import { describe, expect, it } from 'vitest';
import {
  axisRange,
  numericRows,
  quantileValue,
  selectExtreme,
  selectRange,
  selectRank,
  selectRows,
} from '../../src/annotation/utils';

describe('selectRows', () => {
  it('deduplicates overlapping selectors in source order', () => {
    const data = [
      { id: 'a', group: 'North' },
      { id: 'b', group: 'South' },
      { id: 'c', group: 'North' },
    ];
    expect(selectRows(data, [{ id: 'c' }, { group: 'North' }])).toEqual([data[0], data[2]]);
    expect(selectRows(data, { id: 'missing' }, { allowUnmatched: true })).toEqual([]);
    expect(() => selectRows(data, { id: 'missing' })).toThrow('matches no data');
  });
});

describe('numericRows', () => {
  it('omits missing and nonfinite values but does not coerce numeric strings', () => {
    const row = { value: 0 };
    expect(
      numericRows([row, { value: null }, { value: NaN }, { value: Infinity }], 'value'),
    ).toEqual([{ row, value: 0 }]);
    expect(() => numericRows([{ value: '10' }], 'value')).toThrow('finite numeric');
  });
});

describe('selectExtreme', () => {
  it('finds both ends of an unsorted ISO date field and preserves ties', () => {
    const data = ['2026-01-03', '2026-01-01', '2026-01-04', '2026-01-04'].map((date, id) => ({
      date,
      id,
    }));
    expect(selectExtreme(data, 'date', true, true)).toEqual([data[2], data[3]]);
    expect(selectExtreme(data, 'date', false, true)).toEqual([data[1]]);
  });
});

describe('selectRank', () => {
  it('breaks ties in source order without mutating input', () => {
    const data = [20, 40, 40, 10].map((value, id) => ({ value, id }));
    const original = [...data];
    expect(selectRank(data, 'value', 1, true)).toEqual([data[1]]);
    expect(selectRank(data, 'value', 99, false)).toEqual([data[3], data[0], data[1], data[2]]);
    expect(data).toEqual(original);
  });

  it.each([0, 1.5, Infinity])('rejects invalid rank size %s', (n) => {
    expect(() => selectRank([{ value: 10 }], 'value', n, true)).toThrow('positive integer');
  });
});

describe('selectRange', () => {
  it('includes both endpoints inside and excludes them outside', () => {
    const data = [10, 20, 30, 40, 50].map((value) => ({ value }));
    expect(selectRange(data, 'value', [20, 40], false)).toEqual(data.slice(1, 4));
    expect(selectRange(data, 'value', [20, 40], true)).toEqual([data[0], data[4]]);
    expect(selectRange(data, 'value', [40, 40], false)).toEqual([data[3]]);
  });

  it.each([
    [40, 20],
    [20, Infinity],
  ] as const)('rejects bounds %s to %s', (low, high) => {
    expect(() => selectRange([{ value: 30 }], 'value', [low, high], false)).toThrow(
      'ordered bounds',
    );
  });
});

describe('quantileValue', () => {
  it.each([
    [[10, 20, 30], 0, 10],
    [[10, 20, 30], 1, 30],
    [[10, 20, 30], 0.9, 28],
    [[10, 20, 30, 40], 0.5, 25],
    [[7], 0.95, 7],
  ] as const)('interpolates %j at %s', (values, p, expected) => {
    expect(quantileValue([...values], p)).toBe(expected);
  });

  it('interpolates finite extremes without overflowing', () => {
    expect(quantileValue([-1e308, 1e308], 0.5)).toBe(0);
    expect(quantileValue([1e308, 1e308], 0.5)).toBe(1e308);
  });

  it.each([-0.1, 1.1, NaN, Infinity])('rejects invalid probability %s', (p) => {
    expect(() => quantileValue([10, 20], p)).toThrow('quantile p');
  });
});

describe('axisRange', () => {
  it('preserves numeric, category and time boundaries in the original field', () => {
    expect(axisRange('revenue', [10, 25])).toEqual({ revenue: [10, 25] });
    expect(axisRange('category', ['B', 'D'])).toEqual({ category: ['B', 'D'] });
    expect(axisRange('date', ['2026-01-02', '2026-01-04'])).toEqual({
      date: ['2026-01-02', '2026-01-04'],
    });
  });

  it.each(
    [[], [0], [0, 1, 2], [0, Infinity], ['', 'D'], [0, 'D'], [null, 1], [30, 10]].map((bounds) => [
      bounds,
    ]),
  )('rejects invalid boundaries %j', (bounds) => {
    expect(() => axisRange('value', bounds)).toThrow('Invalid annotation:');
  });
});
