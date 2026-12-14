import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'outlier-column-default',
  { type: 'column', data: categoryValues },
  { type: 'outlier', factor: 1.5 },
);
