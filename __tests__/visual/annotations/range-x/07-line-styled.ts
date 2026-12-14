import { annotated } from '../../fixture';
import { rangeStyle, timeValues } from '../../fixture-data';

export default annotated(
  'range-x-styled',
  { type: 'line', data: timeValues },
  { type: 'rangeX', range: [2, 5], label: 'Campaign', style: rangeStyle },
);
