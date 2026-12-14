import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'bar', data: categoryValues },
  {
    type: 'thresholdHighlight',
    threshold: 58,
    direction: 'below',
    inclusive: true,
    data: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
  },
);
