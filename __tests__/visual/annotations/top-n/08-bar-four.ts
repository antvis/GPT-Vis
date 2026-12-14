import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'top-n-bar-four',
  { type: 'bar', data: categoryValues },
  { type: 'topN', n: 4 },
);
