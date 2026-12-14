import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'median-column-default',
  { type: 'column', data: categoryValues },
  { type: 'median' },
);
