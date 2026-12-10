import { expect, it } from 'vitest';
import { rangeInside } from '../../../src/annotation/components/range-inside';
import { rangeOutside } from '../../../src/annotation/components/range-outside';
import { getAnnotationDefaults } from '../../../src/theme/annotation';

it.each([
  ['rangeInside', rangeInside],
  ['rangeOutside', rangeOutside],
] as const)('rejects invalid fixed bounds for table %s even without rows', (type, component) => {
  expect(() =>
    component.table([{ type, range: [15, 0], data: { field: 'value' } }], {
      chartType: 'table',
      data: [] as { value: number }[],
      defaults: getAnnotationDefaults('table'),
    }),
  ).toThrow('range needs two finite, ordered bounds');
});
