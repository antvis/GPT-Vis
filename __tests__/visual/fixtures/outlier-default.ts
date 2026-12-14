import { annotated } from '../fixture';
import { scatterValues } from './shared';

export const outlierDefault = annotated(
  'outlier-default',
  { type: 'scatter', data: scatterValues },
  { type: 'outlier', factor: 1.5 },
);
