import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'mean-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'mean' },
);
