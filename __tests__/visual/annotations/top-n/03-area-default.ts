import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'top-n-area-default',
  { type: 'area', data: timeValues },
  { type: 'topN', n: 2 },
);
