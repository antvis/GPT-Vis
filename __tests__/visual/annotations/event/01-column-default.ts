import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'event-default',
  { type: 'column', data: categoryValues },
  { type: 'event', data: { category: 'D' } },
);
