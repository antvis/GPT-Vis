import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'threshold-highlight-column-default',
  { type: 'column', data: categoryValues },
  { type: 'thresholdHighlight', threshold: 55, direction: 'above' },
);
