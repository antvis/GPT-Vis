import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  { type: 'line', data: timeValues },
  { type: 'thresholdHighlight', threshold: 55, direction: 'above' },
);
