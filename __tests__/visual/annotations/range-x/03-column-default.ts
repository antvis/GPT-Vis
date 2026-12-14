import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'range-x-column-default',
  { type: 'column', data: categoryValues },
  { type: 'rangeX', range: ['B', 'E'] },
);
