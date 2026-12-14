import { annotated } from '../fixture';
import { timeValues } from './shared';

export const rangeXDefault = annotated(
  'rangeX-default',
  { type: 'area', data: timeValues },
  { type: 'rangeX', range: [2, 5] },
);
