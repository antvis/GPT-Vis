import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'bar', data: categoryValues },
  { type: 'thresholdHighlight', threshold: 55, direction: 'above' },
);
