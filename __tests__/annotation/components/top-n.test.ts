import { expect, it } from 'vitest';
import { topN } from '../../../src/annotation/components/top-n';
import { getAnnotationStyle } from '../../../src/theme/annotation';
import { getThemeObject } from '../../../src/theme/g2';

it('ranks the mapped value after applying the selector, even when fields resemble options', () => {
  const data = [
    { field: 'A', n: 5 },
    { field: 'B', n: 10 },
    { field: 'A', n: 8 },
  ];
  expect(
    topN.g2([{ type: 'topN', n: 1, data: { field: 'A' } }], {
      chartType: 'line',
      mapping: { x: 'field', y: 'n', data },
      defaults: getAnnotationStyle(getThemeObject('line')),
    }),
  ).toMatchObject([{ data: [data[2]], label: 'Top 1' }]);
});
