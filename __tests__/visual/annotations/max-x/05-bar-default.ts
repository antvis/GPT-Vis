import { annotated } from '../../fixture';
import { datedCategoryValues } from '../../fixture-data';

export default annotated(
  'max-x-bar-default',
  { type: 'bar', data: datedCategoryValues },
  { type: 'maxX' },
);
