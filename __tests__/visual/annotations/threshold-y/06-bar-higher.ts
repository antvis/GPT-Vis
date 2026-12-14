import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'threshold-y-bar-higher',
  { type: 'bar', data: categoryValues },
  { type: 'thresholdY', threshold: 90 },
);
