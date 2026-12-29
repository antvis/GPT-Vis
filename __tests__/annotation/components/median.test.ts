import { describe, expect, it } from 'vitest';
import { median } from '../../../src/annotation/components/median';
import { getAnnotationStyle } from '../../../src/theme/annotation';
import { getThemeObject } from '../../../src/theme/g2';

const defaults = getAnnotationStyle(getThemeObject('line'));
describe('median', () => {
  it('hides floating-point noise in the time label', () => {
    const data = [0.1, 0.2].map((time) => ({ time, revenue: 10 }));
    expect(
      median.g2([{ type: 'median', axis: 'x' }], {
        chartType: 'line',
        mapping: { x: 'time', y: 'revenue', data },
        defaults,
      }),
    ).toMatchObject([{ label: 'Median: 0.15' }]);
  });

  it.each([
    [[30, 10, 20], 20],
    [[30, null, NaN, 10], 20],
    [[1e308, 1e308], 1e308],
  ] satisfies [(number | null)[], number][])(
    'sorts valid observations from %j without changing source order',
    (values, expected) => {
      const data = values.map((revenue, time) => ({ time, revenue }));
      const before = structuredClone(data);
      expect(
        median.g2([{ type: 'median' }], {
          chartType: 'line',
          mapping: { x: 'time', y: 'revenue', data },
          defaults,
        }),
      ).toMatchObject([{ data: { revenue: expected } }]);
      expect(data).toEqual(before);
    },
  );
});
