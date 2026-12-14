import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'range-y-line-default',
  { type: 'line', data: timeValues },
  { type: 'rangeY', range: [30, 60] },
);
