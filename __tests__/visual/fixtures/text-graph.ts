import { annotated } from '../fixture';
import { dagreGraph } from './shared';

export const textGraph = annotated('text-graph', dagreGraph, {
  type: 'text',
  data: { name: 'Designer' },
  label: 'Review node',
});
