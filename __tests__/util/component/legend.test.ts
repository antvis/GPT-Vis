import { expect, it } from 'vitest';
import { getColorLegend, getContinuousLegend } from '../../../src/util/component/legend';

it('uses G2 defaults when the color legend is visible and disables it otherwise', () => {
  expect(getColorLegend(true)).toEqual({ color: {} });
  expect(getColorLegend(false)).toBe(false);
});

it('uses the same localized values on the ribbon and indicator', () => {
  const { legend, formatValue } = getContinuousLegend({}, 20000, 'zh-CN');
  expect(legend.color.labelFormatter({ label: 12345 })).toBe('1.23万');
  expect(formatValue(12345)).toBe('1.23万');
});
