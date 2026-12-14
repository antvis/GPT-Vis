import { annotated } from '../../fixture';
import { datedCategoryValues } from '../../fixture-data';

export default annotated(
  'min-x-bar-default',
  { type: 'bar', data: datedCategoryValues },
  { type: 'minX' },
);
