import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'outlier-table-selected-rows',
  { type: 'table', data: categoryValues },
  {
    type: 'outlier',
    factor: 0.75,
    data: {
      field: 'value',
      row: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
    },
    label: 'Selected result',
  },
);
