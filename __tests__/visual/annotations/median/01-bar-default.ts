import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'median-default',
  { type: 'bar', data: categoryValues },
  { type: 'median' },
);
