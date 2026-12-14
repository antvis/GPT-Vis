import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'top-n-pie-default',
  { type: 'pie', data: categoryValues },
  { type: 'topN', n: 2 },
);
