import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const minYDefault = annotated(
  'minY-default',
  { type: 'bar', data: categoryValues },
  { type: 'minY' },
);
