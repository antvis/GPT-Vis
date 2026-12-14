import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'threshold-y-column-default',
  { type: 'column', data: categoryValues },
  { type: 'thresholdY', threshold: 55 },
);
