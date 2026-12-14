import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'outlier-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'outlier', factor: 1.5 },
);
