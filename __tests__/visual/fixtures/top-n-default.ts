import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const topNDefault = annotated(
  'topN-default',
  { type: 'bar', data: categoryValues },
  { type: 'topN', n: 2 },
);
