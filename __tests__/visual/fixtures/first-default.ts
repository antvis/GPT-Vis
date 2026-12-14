import { annotated } from '../fixture';
import { timeValues } from './shared';

export const firstDefault = annotated(
  'first-default',
  { type: 'line', data: timeValues },
  { type: 'first' },
);
