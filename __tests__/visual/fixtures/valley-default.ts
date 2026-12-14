import { annotated } from '../fixture';
import { timeValues } from './shared';

export const valleyDefault = annotated(
  'valley-default',
  { type: 'line', data: timeValues },
  { type: 'valley', minProminence: 10, minDistance: 2 },
);
