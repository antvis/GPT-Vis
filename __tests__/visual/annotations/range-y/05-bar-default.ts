import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'range-y-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'rangeY', range: [30, 60] },
);
