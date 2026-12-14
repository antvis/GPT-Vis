import { annotated } from '../fixture';
import { guideLine } from './shared';

export const rangeLine = annotated('range-line', guideLine, {
  type: 'range',
  data: { time: [2, 4] },
  label: 'Campaign',
});
