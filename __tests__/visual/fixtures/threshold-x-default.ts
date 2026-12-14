import { annotated } from '../fixture';
import { scatterValues } from './shared';

export const thresholdXDefault = annotated(
  'thresholdX-default',
  { type: 'scatter', data: scatterValues },
  { type: 'thresholdX', threshold: 4 },
);
