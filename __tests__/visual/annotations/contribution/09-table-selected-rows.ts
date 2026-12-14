import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'contribution-table-selected-rows',
  { type: 'table', data: categoryValues },
  {
    type: 'contribution',
    data: {
      field: 'value',
      row: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
    },
    label: 'Selected result',
  },
);
