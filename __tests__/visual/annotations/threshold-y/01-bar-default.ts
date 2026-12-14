import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'thresholdY-default',
  { type: 'bar', data: categoryValues },
  { type: 'thresholdY', threshold: 55 },
);
