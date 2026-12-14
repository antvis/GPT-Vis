import { annotated } from '../fixture';
import { timeValues } from './shared';

export const minXDefault = annotated(
  'minX-default',
  { type: 'area', data: timeValues },
  { type: 'minX' },
);
