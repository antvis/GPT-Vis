import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'max-y-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'maxY' },
);
