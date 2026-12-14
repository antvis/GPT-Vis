import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'threshold-x-column-default',
  { type: 'column', data: categoryValues },
  { type: 'thresholdX', threshold: 'D' },
);
