import { describe, expect, it } from 'vitest';
import { trendLine } from '../../../src/annotation/components/trend-line';
import { getAnnotationStyle } from '../../../src/theme/annotation';
import { getThemeObject } from '../../../src/theme/g2';
import type { Annotation } from '../../../src/types/annotation';

type Row = { x: number; y: number; group?: string };
const defaults = getAnnotationStyle(getThemeObject('scatter'));
function fit(
  data: Row[],
  options: Extract<Annotation<Row>, { type: 'trendLine' }> = { type: 'trendLine' },
) {
  return trendLine.g2([options], {
    chartType: 'scatter',
    mapping: { x: 'x', y: 'y', series: 'group', data },
    defaults,
  });
}

describe('trendLine', () => {
  it('pools colors, preserves duplicate observations and orders endpoints by X', () => {
    const repeated = { x: 1, y: 6, group: 'B' };
    const data = [{ x: 2, y: 5, group: 'A' }, repeated, { x: 0, y: 1, group: 'A' }, repeated];
    expect(fit(data)).toMatchObject([
      {
        type: 'path',
        data: [
          { x: 0, y: expect.closeTo(2.5) },
          { x: 2, y: expect.closeTo(6.5) },
        ],
      },
    ]);
  });

  it('omits underdetermined fits but keeps horizontal lines', () => {
    const a = { x: 1, y: 7 };
    expect(fit([])).toEqual([]);
    expect(fit([a])).toEqual([]);
    expect(fit([a, { x: 1, y: 8 }])).toEqual([]);
    const flat = [a, { x: 2, y: 7 }];
    expect(fit(flat)).toMatchObject([{ data: flat }]);
  });

  it('handles large offsets and products without losing the slope', () => {
    const data = [
      { x: 1e15, y: -1e308 },
      { x: 1e15 + 1, y: 1e308 },
    ];
    expect(fit(data)).toMatchObject([{ data }]);
  });

  it('skips a fit if an extrapolated endpoint overflows', () => {
    expect(
      fit([
        { x: 0, y: 0 },
        { x: 1, y: Number.MAX_VALUE },
        { x: 2, y: Number.MAX_VALUE },
      ]),
    ).toEqual([]);
  });

  it('rejects unsupported methods in untyped input', () => {
    expect(() => fit([], { type: 'trendLine', method: 'other' as never })).toThrow('linear');
  });
});
