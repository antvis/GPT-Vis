import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'range-inside-line-default',
  { type: 'line', data: timeValues },
  { type: 'rangeInside', range: [30, 60] },
);
