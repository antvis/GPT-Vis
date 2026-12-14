import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'bottom-n-pie-default',
  { type: 'pie', data: categoryValues },
  { type: 'bottomN', n: 2 },
);
