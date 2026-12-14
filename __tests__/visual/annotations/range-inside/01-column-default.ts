import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'rangeInside-default',
  { type: 'column', data: categoryValues },
  { type: 'rangeInside', range: [30, 60] },
);
