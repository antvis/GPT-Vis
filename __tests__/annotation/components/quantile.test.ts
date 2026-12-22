import { describe, expect, it } from 'vitest';
import { quantile } from '../../../src/annotation/components/quantile';
import { getAnnotationStyle } from '../../../src/theme/annotation';
import { getThemeObject } from '../../../src/theme/g2';

const defaults = getAnnotationStyle(getThemeObject('line'));
describe('quantile', () => {
  it('formats the interpolated time separately from the percentile name', () => {
    const data = [0, 1, 2, 3].map((time) => ({ time, revenue: 10 }));
    expect(
      quantile.g2([{ type: 'quantile', p: 0.1, axis: 'x' }], {
        chartType: 'line',
        mapping: { x: 'time', y: 'revenue', data },
        defaults,
      }),
    ).toMatchObject([{ label: 'P10: 0.3' }]);
  });

  it.each([
    [0.29, 'P29'],
    [0.99995, 'P99.995'],
    [0.99999, 'P99.999'],
    [1, 'P100'],
  ] as const)('keeps the percentile name for p=%s independent of the measure format', (p, name) => {
    const data = [{ time: 1, value: 0.125 }];
    expect(
      quantile.g2([{ type: 'quantile', p, format: '.1%' }], {
        chartType: 'line',
        mapping: { x: 'time', y: 'value', data },
        defaults,
      }),
    ).toMatchObject([{ label: `${name}: 12.5%` }]);
  });

  it('selects candidates before calculating the quantile of the requested axis', () => {
    const data = [
      { time: 4, revenue: 10, group: 'A' },
      { time: 0, revenue: 30, group: 'A' },
      { time: 100, revenue: 100, group: 'B' },
    ];
    expect(
      quantile.g2([{ type: 'quantile', p: 0.9, axis: 'x', data: { group: 'A' } }], {
        chartType: 'line',
        mapping: { x: 'time', y: 'revenue', data },
        defaults,
      }),
    ).toMatchObject([{ data: { time: 3.6 } }]);
    expect(data.map(({ time }) => time)).toEqual([4, 0, 100]);
  });

  it('validates probability even when there are no observations', () => {
    const context = {
      chartType: 'line' as const,
      mapping: {
        x: 'time' as const,
        y: 'revenue' as const,
        data: [] as { time: number; revenue: number }[],
      },
      defaults,
    };
    expect(quantile.g2([{ type: 'quantile', p: 0.5 }], context)).toEqual([]);
    expect(() => quantile.g2([{ type: 'quantile', p: NaN }], context)).toThrow('quantile p');
  });
});
