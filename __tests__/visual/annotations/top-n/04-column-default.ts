import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'top-n-column-default',
  { type: 'column', data: categoryValues },
  { type: 'topN', n: 2 },
);
