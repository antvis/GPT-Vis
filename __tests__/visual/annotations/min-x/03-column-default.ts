import { annotated } from '../../fixture';
import { datedCategoryValues } from '../../fixture-data';

export default annotated(
  'min-x-column-default',
  { type: 'column', data: datedCategoryValues },
  { type: 'minX' },
);
