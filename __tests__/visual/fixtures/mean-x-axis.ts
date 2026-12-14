import { annotated } from '../fixture';
import { scatterValues } from './shared';

export const meanXAxis = annotated(
  'mean-x-axis',
  { type: 'scatter', data: scatterValues },
  { type: 'mean', axis: 'x' },
);
