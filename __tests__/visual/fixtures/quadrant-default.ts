import { annotated } from '../fixture';
import { scatterValues } from './shared';

export const quadrantDefault = annotated(
  'quadrant-default',
  { type: 'scatter', data: scatterValues },
  { type: 'quadrant', data: { x: 4.5, y: 55 } },
);
