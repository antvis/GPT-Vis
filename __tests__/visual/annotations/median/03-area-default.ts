import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'median-area-default',
  { type: 'area', data: timeValues },
  { type: 'median' },
);
