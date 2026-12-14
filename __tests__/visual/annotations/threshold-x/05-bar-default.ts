import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'threshold-x-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'thresholdX', threshold: 'D' },
);
