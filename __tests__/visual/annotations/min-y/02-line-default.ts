import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'min-y-line-default',
  { type: 'line', data: timeValues },
  { type: 'minY' },
);
