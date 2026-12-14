import { annotated } from '../fixture';
import { guideLine } from './shared';

export const pathLine = annotated('path-line', guideLine, {
  type: 'path',
  data: { value: 48 },
  label: 'Plan',
});
