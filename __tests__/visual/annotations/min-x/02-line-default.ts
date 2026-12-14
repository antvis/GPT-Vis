import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'min-x-line-default',
  { type: 'line', data: timeValues },
  { type: 'minX' },
);
