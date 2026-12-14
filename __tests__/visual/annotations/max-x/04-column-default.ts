import { annotated } from '../../fixture';
import { datedCategoryValues } from '../../fixture-data';

export default annotated(
  'max-x-column-default',
  { type: 'column', data: datedCategoryValues },
  { type: 'maxX' },
);
