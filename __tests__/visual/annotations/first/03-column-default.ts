import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'first-column-default',
  { type: 'column', data: categoryValues },
  { type: 'first' },
);
