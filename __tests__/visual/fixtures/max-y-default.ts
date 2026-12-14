import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const maxYDefault = annotated(
  'maxY-default',
  { type: 'column', data: categoryValues },
  { type: 'maxY' },
);
