import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'threshold-y-numeric-span',
  { type: 'line', data: timeValues },
  { type: 'thresholdY', threshold: 55, span: [2, 6], label: 'Window' },
);
