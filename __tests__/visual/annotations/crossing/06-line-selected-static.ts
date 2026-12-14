import { annotated } from '../../fixture';
import { pointStyle } from '../../fixture-data';

export default annotated(
  'crossing-selected-static',
  {
    type: 'line',
    data: [
      { time: 1, value: 24, group: 'Actual' },
      { time: 2, value: 58, group: 'Actual' },
      { time: 3, value: 31, group: 'Actual' },
      { time: 4, value: 76, group: 'Actual' },
      { time: 5, value: 29, group: 'Actual' },
      { time: 6, value: 54, group: 'Actual' },
      { time: 7, value: 36, group: 'Actual' },
      { time: 8, value: 140, group: 'Actual' },
    ],
  },
  { type: 'crossing', threshold: 55, data: { group: 'Actual' }, pulse: false, style: pointStyle },
);
