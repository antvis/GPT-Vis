import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'median-line-default',
  { type: 'line', data: timeValues },
  { type: 'median' },
);
