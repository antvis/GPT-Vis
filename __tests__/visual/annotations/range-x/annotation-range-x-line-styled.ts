import { annotated } from '../../fixture';
import { rangeStyle, timeValues } from '../../fixture-data';

export default annotated(
  { type: 'line', data: timeValues },
  { type: 'rangeX', range: [2, 5], label: 'Campaign', style: rangeStyle },
);
