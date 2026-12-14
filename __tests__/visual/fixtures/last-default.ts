import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const lastDefault = annotated(
  'last-default',
  { type: 'column', data: categoryValues },
  { type: 'last' },
);
