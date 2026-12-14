import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'range-inside-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'rangeInside', range: [30, 60] },
);
