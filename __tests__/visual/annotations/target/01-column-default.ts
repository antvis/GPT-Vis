import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'target-default',
  { type: 'column', data: categoryValues },
  { type: 'target', target: 65 },
);
