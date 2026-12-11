import { expect, it } from 'vitest';
import { range, resolveBand } from '../../../src/annotation/components/range';

type Row = { time: string | number; value: number };

it('builds a fixed band and both boundary lines for the mapped Y field', () => {
  const row = { time: 1, value: 811 };
  const { reference, getBounds } = range.createReference(
    { range: [876, 1068] },
    { chartType: 'line', mapping: { x: 'time', y: 'value', data: [row] } },
    [row],
  );
  expect(reference).toMatchObject([
    { type: 'range', data: { value: [876, 1068] } },
    { type: 'path', data: { value: 876 } },
    { type: 'path', data: { value: 1068 } },
  ]);
  expect(getBounds(row)).toEqual([876, 1068]);
});

it('aligns samples by exact X value rather than index and skips invalid or unmatched samples', () => {
  const data: Row[] = [
    { time: 1, value: 20 },
    { time: 2, value: 30 },
    { time: '1', value: 20 },
    { time: 3, value: 20 },
    { time: 4, value: 20 },
  ];
  const { pairs, extent } = resolveBand({ x: 'time', data }, data, [
    [2, 25, 35],
    [1, 15, 25],
    [3, 35, 25],
    [5, -100, 100],
  ]);
  expect(data.map((row) => pairs.get(row))).toEqual([
    [15, 25],
    [25, 35],
    undefined,
    undefined,
    undefined,
  ]);
  expect(extent).toEqual([15, 35]);
});

it('breaks only the series with missing bounds and excludes isolated runs from the extent', () => {
  const data = [
    { time: 1, group: 'A' },
    { time: 2, group: 'A' },
    { time: 2, group: 'B' },
    { time: 3, group: 'A' },
    { time: 4, group: 'A' },
    { time: 4, group: 'B' },
    { time: 5, group: 'A' },
    { time: 6, group: 'A' },
    { time: 7, group: 'A' },
  ];
  const { pairs, segments, extent } = resolveBand({ x: 'time', series: 'group', data }, data, [
    [1, 10, 20],
    [2, 15, 25],
    [4, 25, 35],
    [5, 35, 45],
    [7, -100, 100],
  ]);
  expect(segments.map(({ anchor, points }) => [anchor.group, points.map(([x]) => x)])).toEqual([
    ['A', [1, 2]],
    ['B', [2, 4]],
    ['A', [4, 5]],
  ]);
  expect(extent).toEqual([10, 45]);
  expect(pairs.has(data[3])).toBe(false);
  expect(pairs.get(data[8])).toEqual([-100, 100]);
});

it('returns bounds for repeated observations at one X without creating a band', () => {
  const data = [
    { time: 1, value: 20 },
    { time: 1, value: 30 },
  ];
  const { pairs, segments, extent } = resolveBand({ x: 'time', data }, data, [[1, 15, 25]]);
  expect(segments).toEqual([]);
  expect(extent).toBeUndefined();
  expect(data.map((row) => pairs.get(row))).toEqual([
    [15, 25],
    [15, 25],
  ]);
});

it('rejects duplicate X values within one dynamic range', () => {
  const data: Row[] = [];
  expect(() =>
    resolveBand({ x: 'time', data }, data, [
      [1, 15, 25],
      [1, 25, 35],
    ]),
  ).toThrow('duplicate range bounds');
});

it('rejects reversed or nonfinite fixed bounds', () => {
  expect(() => range.validateNumericBounds([15, 0])).toThrow('ordered bounds');
  expect(() => range.validateNumericBounds([0, Infinity])).toThrow('ordered bounds');
});
