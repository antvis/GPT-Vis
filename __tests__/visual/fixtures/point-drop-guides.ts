import { annotated } from '../fixture';
import { guideLine } from './shared';

export const pointDropGuides = annotated('point-drop-guides', guideLine, {
  type: 'point',
  data: { time: 3, value: 36 },
  dropTo: ['x', 'y'],
  pulse: false,
  label: 'Audit',
});
