import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'target-line-default',
  { type: 'line', data: timeValues },
  { type: 'target', target: 65 },
);
