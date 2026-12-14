import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'threshold-highlight-line-default',
  { type: 'line', data: timeValues },
  { type: 'thresholdHighlight', threshold: 55, direction: 'above' },
);
