import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'range-y-column-default',
  { type: 'column', data: categoryValues },
  { type: 'rangeY', range: [30, 60] },
);
