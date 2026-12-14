import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'event-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'event', data: { category: 'D' } },
);
