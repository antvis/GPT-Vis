import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'range-inside-column-narrow',
  { type: 'column', data: categoryValues },
  { type: 'rangeInside', range: [40, 55] },
);
