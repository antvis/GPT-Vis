import { expect, it } from 'vitest';
import type { MarkOptions } from '../../src/annotation/runtime';
import { extendSourceScales, mergeBounds } from '../../src/annotation/scale';

it('merges finite bounds without mutating the original domain', () => {
  const initial: [number, number] = [0, 10];
  expect(mergeBounds(initial, [NaN, Infinity, null, -3, 15])).toEqual([-3, 15]);
  expect(initial).toEqual([0, 10]);
});

it('preserves only requested numeric axes without replacing explicit domains', () => {
  const mark: MarkOptions = {
    encode: { x: 'time', y: 'value' },
    scale: { x: { nice: true }, y: { domain: [0, 5] } },
  };
  const mapping = {
    x: 'time' as const,
    y: 'value' as const,
    data: [
      { time: 3, value: 9 },
      { time: 1, value: 1 },
    ],
  };
  extendSourceScales([mark], mapping, [], new Set(['y']));
  expect(mark.scale).toEqual({ x: { nice: true }, y: { domain: [0, 5] } });
  extendSourceScales([mark], mapping, [], new Set(['x']));
  expect(mark.scale?.x).toMatchObject({ nice: true, domain: [1, 3] });
});

it('combines a preserved source domain with explicit annotation extents', () => {
  const mark: MarkOptions = { encode: { x: 'time', y: 'value' } };
  extendSourceScales(
    [mark],
    { x: 'time', y: 'value', data: [{ time: 1, value: 25 }] },
    [{ axis: 'y', bounds: [10, 20] }],
    new Set(['y']),
  );
  expect(mark.scale?.y.domain).toEqual([10, 25]);
  expect(mark.scale?.x).toBeUndefined();
});

it('combines source values, existing domain constraints and annotation extents on the shared axis', () => {
  const marks: MarkOptions[] = [
    { encode: { x: 'time', y: 'value' }, scale: { y: { nice: true, domain: [3, 90] } } },
    { encode: { x: 'time', y: 'value' }, scale: { y: { domainMin: 0 } } },
    { encode: { x: 'time' } },
  ];
  const mapping = {
    x: 'time' as const,
    y: 'value' as const,
    data: [
      { time: 1, value: -5 },
      { time: 2, value: 40 },
    ],
  };

  extendSourceScales(marks, mapping, [
    { axis: 'y', bounds: [10, 70] },
    { axis: 'y', bounds: [20, 120] },
  ]);

  expect(marks[0].scale).toEqual({
    y: { nice: true, domain: [-5, 120], domainMin: -5, domainMax: 120 },
  });
  expect(marks[1].scale?.y.domain).toEqual([-5, 120]);
  expect(marks[2].scale).toBeUndefined();
});

it('keeps explicit domain limits from all marks when the reference is narrower', () => {
  const marks: MarkOptions[] = [
    { encode: { x: 'time', y: 'value' }, scale: { y: { domain: [-20, 80] } } },
    { encode: { x: 'time', y: 'value' }, scale: { y: { domainMax: 90 } } },
  ];
  extendSourceScales(marks, { x: 'time', y: 'value', data: [{ time: 1, value: 25 }] }, [
    { axis: 'y', bounds: [10, 40] },
  ]);
  expect(marks.map((mark) => mark.scale?.y.domain)).toEqual([
    [-20, 90],
    [-20, 90],
  ]);
});
