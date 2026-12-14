import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'quantile-column-default',
  { type: 'column', data: categoryValues },
  { type: 'quantile', p: 0.9 },
);
