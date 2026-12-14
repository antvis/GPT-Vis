import { annotated } from '../fixture';
import { scatterValues } from './shared';

export const rangeYDefault = annotated(
  'rangeY-default',
  { type: 'scatter', data: scatterValues },
  { type: 'rangeY', range: [30, 60] },
);
