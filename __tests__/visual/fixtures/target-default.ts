import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const targetDefault = annotated(
  'target-default',
  { type: 'column', data: categoryValues },
  { type: 'target', target: 65 },
);
