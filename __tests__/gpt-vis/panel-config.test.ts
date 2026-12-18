import { expect, it } from 'vitest';
import { checkRows, valueScale } from '../../src/gpt-vis/panel-config';

it('identifies the panel and row when a series key is missing', () => {
  expect(() =>
    checkRows(
      {
        type: 'line',
        data: [
          { time: 1, value: 10, group: 'A' },
          { time: 2, value: 20 },
        ],
      },
      'charts[1].',
    ),
  ).toThrow('charts[1].data[1].group');
});

it('keeps equal nonzero line values inside a finite nondegenerate domain', () => {
  const {
    domain: [min, max],
  } = valueScale([{ type: 'line', data: [{ time: 1, value: 50 }] }]);
  expect(min).toBeGreaterThan(0);
  expect(min).toBeLessThan(50);
  expect(max).toBeGreaterThan(50);
  expect(Number.isFinite(max)).toBe(true);
});
