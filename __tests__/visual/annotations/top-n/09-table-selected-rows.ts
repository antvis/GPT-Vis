import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'top-n-table-selected-rows',
  { type: 'table', data: categoryValues },
  {
    type: 'topN',
    n: 1,
    data: {
      field: 'value',
      row: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
    },
    label: 'Selected result',
  },
);
