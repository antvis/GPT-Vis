import { expect, it } from 'vitest';
import { getColorLegend } from '../../../src/util/component/legend';

it('uses G2 defaults when the color legend is visible and disables it otherwise', () => {
  expect(getColorLegend(true)).toEqual({ color: {} });
  expect(getColorLegend(false)).toBe(false);
});
