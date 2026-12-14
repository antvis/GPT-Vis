import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'range-inside-table-selected-rows',
  { type: 'table', data: categoryValues },
  {
    type: 'rangeInside',
    range: [30, 60],
    data: {
      field: 'value',
      row: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
    },
    label: 'Selected result',
  },
);
