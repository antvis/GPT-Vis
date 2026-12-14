import { annotated } from '../fixture';

export const crossingSeries = annotated(
  'crossing-series',
  {
    type: 'line',
    data: [
      { time: 1, value: 25, group: 'Actual' },
      { time: 1, value: 55, group: 'Budget' },
      { time: 2, value: 45, group: 'Actual' },
      { time: 2, value: 55, group: 'Budget' },
      { time: 3, value: 75, group: 'Actual' },
      { time: 3, value: 55, group: 'Budget' },
      { time: 4, value: 65, group: 'Actual' },
      { time: 4, value: 55, group: 'Budget' },
      { time: 5, value: 35, group: 'Actual' },
      { time: 5, value: 55, group: 'Budget' },
      { time: 6, value: 20, group: 'Actual' },
      { time: 6, value: 55, group: 'Budget' },
    ],
  },
  {
    type: 'crossing',
    direction: 'both',
    data: {
      series: [{ group: 'Actual' }, { group: 'Budget' }],
    },
  },
);
