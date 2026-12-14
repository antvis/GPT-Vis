import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'bottom-n-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'bottomN', n: 2 },
);
