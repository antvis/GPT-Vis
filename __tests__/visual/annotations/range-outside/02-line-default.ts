import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'range-outside-line-default',
  { type: 'line', data: timeValues },
  { type: 'rangeOutside', range: [30, 60] },
);
