import { annotated } from '../fixture';
import { timeValues } from './shared';

export const peakProminent = annotated(
  'peak-prominent',
  { type: 'area', data: timeValues },
  { type: 'peak', minProminence: 30, minDistance: 3 },
);
