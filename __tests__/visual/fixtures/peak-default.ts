import { annotated } from '../fixture';
import { timeValues } from './shared';

export const peakDefault = annotated(
  'peak-default',
  { type: 'area', data: timeValues },
  { type: 'peak', minProminence: 10, minDistance: 2 },
);
