import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'range-outside-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'rangeOutside', range: [30, 60] },
);
