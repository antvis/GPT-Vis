import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'bottom-n-line-default',
  { type: 'line', data: timeValues },
  { type: 'bottomN', n: 2 },
);
