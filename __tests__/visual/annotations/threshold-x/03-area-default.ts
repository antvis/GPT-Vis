import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'threshold-x-area-default',
  { type: 'area', data: timeValues },
  { type: 'thresholdX', threshold: 4 },
);
