import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const meanDefault = annotated(
  'mean-default',
  { type: 'column', data: categoryValues },
  { type: 'mean' },
);
