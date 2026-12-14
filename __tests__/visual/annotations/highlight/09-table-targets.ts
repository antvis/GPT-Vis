import { annotated } from '../../fixture';
import { categoryValues, highlightStyle } from '../../fixture-data';

export default annotated(
  'highlight-table-targets',
  { type: 'table', data: categoryValues },
  {
    type: 'highlight',
    data: [
      { row: { category: 'A' } },
      { column: 'value' },
      { row: { category: 'D' }, column: 'category' },
    ],
    label: 'Review',
    style: highlightStyle,
  },
);
