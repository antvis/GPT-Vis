import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'first-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'first' },
);
