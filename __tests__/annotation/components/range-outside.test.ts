import { expect, it } from 'vitest';
import { rangeOutside } from '../../../src/annotation/components/range-outside';
import { getAnnotationStyle } from '../../../src/theme/annotation';
import { getThemeObject } from '../../../src/theme/g2';

it('flags only strict outliers in the selected series that have matching bounds', () => {
  const data = [
    { time: 'Mon', value: 11, group: 'history' },
    { time: 'Mon', value: 19, group: 'actual' },
    { time: 'Tue', value: 30, group: 'actual' },
    { time: 'Wed', value: 51, group: 'actual' },
    { time: 'Thu', value: 7, group: 'actual' },
  ];
  const results = rangeOutside.g2(
    [
      {
        type: 'rangeOutside',
        data: { group: 'actual' },
        range: [
          ['Mon', 20, 40],
          ['Tue', 20, 30],
          ['Wed', 40, 50],
        ],
      },
    ],
    {
      chartType: 'line',
      mapping: { x: 'time', y: 'value', series: 'group', data },
      defaults: getAnnotationStyle(getThemeObject('line')),
    },
  );

  expect(results).toMatchObject([
    { type: 'range' },
    { type: 'highlight', data: [data[1]] },
    { type: 'highlight', data: [data[3]] },
  ]);
});
