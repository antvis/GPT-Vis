import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'top-n-line-default',
  { type: 'line', data: timeValues },
  { type: 'topN', n: 2 },
);
