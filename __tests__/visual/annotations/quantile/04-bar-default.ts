import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'quantile-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'quantile', p: 0.9 },
);
