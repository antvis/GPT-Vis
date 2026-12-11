import { expect, it } from 'vitest';
import { rangeInside } from '../../../src/annotation/components/range-inside';
import { getAnnotationDefaults } from '../../../src/theme/annotation';

it('includes both endpoints when comparing a selected table column', () => {
  const data = [19, 20, 40, 41].map((value) => ({ value }));
  const results = rangeInside.table(
    [{ type: 'rangeInside', range: [20, 40], data: { field: 'value', column: 'value' } }],
    { chartType: 'table', data, defaults: getAnnotationDefaults('table') },
  );

  expect(results).toMatchObject([
    { type: 'highlight', data: [{ row: data[1], column: 'value' }] },
    { type: 'highlight', data: [{ row: data[2], column: 'value' }] },
  ]);
});
