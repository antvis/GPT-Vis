import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'threshold-highlight-bar-selected-rows',
  { type: 'bar', data: categoryValues },
  {
    type: 'thresholdHighlight',
    threshold: 58,
    direction: 'below',
    inclusive: true,
    data: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
  },
);
