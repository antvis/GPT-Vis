import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'event-multiple',
  { type: 'column', data: categoryValues },
  { type: 'event', data: [{ category: 'B' }, { category: 'F' }] },
);
