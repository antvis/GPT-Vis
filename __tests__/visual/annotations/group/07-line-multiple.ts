import { annotated } from '../../fixture';
import { highlightStyle } from '../../fixture-data';

export default annotated(
  'group-multiple',
  {
    type: 'line',
    data: [
      { time: 1, value: 24, group: 'Actual' },
      { time: 1, value: 18, group: 'Budget' },
      { time: 1, value: 10.8, group: 'Forecast' },
      { time: 2, value: 58, group: 'Actual' },
      { time: 2, value: 43.5, group: 'Budget' },
      { time: 2, value: 26.1, group: 'Forecast' },
      { time: 3, value: 31, group: 'Actual' },
      { time: 3, value: 23.25, group: 'Budget' },
      { time: 3, value: 13.950000000000001, group: 'Forecast' },
      { time: 4, value: 76, group: 'Actual' },
      { time: 4, value: 57, group: 'Budget' },
      { time: 4, value: 34.2, group: 'Forecast' },
      { time: 5, value: 29, group: 'Actual' },
      { time: 5, value: 21.75, group: 'Budget' },
      { time: 5, value: 13.05, group: 'Forecast' },
      { time: 6, value: 54, group: 'Actual' },
      { time: 6, value: 40.5, group: 'Budget' },
      { time: 6, value: 24.3, group: 'Forecast' },
      { time: 7, value: 36, group: 'Actual' },
      { time: 7, value: 27, group: 'Budget' },
      { time: 7, value: 16.2, group: 'Forecast' },
      { time: 8, value: 140, group: 'Actual' },
      { time: 8, value: 105, group: 'Budget' },
      { time: 8, value: 63, group: 'Forecast' },
    ],
  },
  {
    type: 'group',
    data: [{ group: 'Actual' }, { group: 'Budget' }],
    label: 'Actual and budget',
    style: highlightStyle,
  },
);
