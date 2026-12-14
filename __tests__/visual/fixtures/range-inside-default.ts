import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const rangeInsideDefault = annotated(
  'rangeInside-default',
  { type: 'column', data: categoryValues },
  { type: 'rangeInside', range: [30, 60] },
);
