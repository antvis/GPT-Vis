import { expect, it } from 'vitest';
import { getLegend } from '../../../src/util/component/legend';

it('uses G2 defaults when the color legend is visible and disables it otherwise', () => {
  expect(getLegend({ visible: true })).toEqual({ color: {} });
  expect(getLegend({ visible: false })).toBe(false);
});

it('uses the same localized values on the ribbon and indicator', () => {
  const { legend, formatValue } = getLegend({
    type: 'continuous',
    theme: {},
    span: 20000,
    locale: 'zh-CN',
  });
  expect(legend.color.labelFormatter({ label: 12345 })).toBe('1.23万');
  expect(formatValue(12345)).toBe('1.23万');
});
