import { annotated } from '../fixture';
import { timeValues } from './shared';

export const quantileDefault = annotated(
  'quantile-default',
  { type: 'line', data: timeValues },
  { type: 'quantile', p: 0.9 },
);
