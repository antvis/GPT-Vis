import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const eventDefault = annotated(
  'event-default',
  { type: 'column', data: categoryValues },
  { type: 'event', data: { category: 'D' } },
);
