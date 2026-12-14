import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'threshold-y-line-default',
  { type: 'line', data: timeValues },
  { type: 'thresholdY', threshold: 55 },
);
