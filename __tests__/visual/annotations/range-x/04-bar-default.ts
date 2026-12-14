import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'range-x-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'rangeX', range: ['B', 'E'] },
);
