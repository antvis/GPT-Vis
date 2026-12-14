import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'threshold-x-line-default',
  { type: 'line', data: timeValues },
  { type: 'thresholdX', threshold: 4 },
);
