import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'bottom-n-table-selected-rows',
  { type: 'table', data: categoryValues },
  {
    type: 'bottomN',
    n: 1,
    data: {
      field: 'value',
      row: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
    },
    label: 'Selected result',
  },
);
