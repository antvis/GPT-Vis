import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const medianDefault = annotated(
  'median-default',
  { type: 'bar', data: categoryValues },
  { type: 'median' },
);
