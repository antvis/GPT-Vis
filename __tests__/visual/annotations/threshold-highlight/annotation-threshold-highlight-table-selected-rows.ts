import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'table', data: categoryValues },
  {
    type: 'thresholdHighlight',
    threshold: 58,
    direction: 'below',
    inclusive: true,
    data: {
      field: 'value',
      row: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
    },
    label: 'Selected result',
  },
);
