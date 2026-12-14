import { annotated } from '../fixture';
import { scatterValues } from './shared';

export const centroidDefault = annotated(
  'centroid-default',
  { type: 'scatter', data: scatterValues },
  { type: 'centroid' },
);
