import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const thresholdYDefault = annotated(
  'thresholdY-default',
  { type: 'bar', data: categoryValues },
  { type: 'thresholdY', threshold: 55 },
);
