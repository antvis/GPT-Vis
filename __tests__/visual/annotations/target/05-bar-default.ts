import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'target-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'target', target: 65 },
);
