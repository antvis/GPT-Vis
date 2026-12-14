import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'topN-default',
  { type: 'bar', data: categoryValues },
  { type: 'topN', n: 2 },
);
