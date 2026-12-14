import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'range-outside-column-default',
  { type: 'column', data: categoryValues },
  { type: 'rangeOutside', range: [30, 60] },
);
