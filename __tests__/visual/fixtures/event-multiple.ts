import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const eventMultiple = annotated(
  'event-multiple',
  { type: 'column', data: categoryValues },
  {
    type: 'event',
    data: [{ category: 'B' }, { category: 'F' }],
  },
);
