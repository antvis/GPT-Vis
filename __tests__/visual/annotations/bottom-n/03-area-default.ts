import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'bottom-n-area-default',
  { type: 'area', data: timeValues },
  { type: 'bottomN', n: 2 },
);
