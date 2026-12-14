import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'range-outside-table-selected-rows',
  { type: 'table', data: categoryValues },
  {
    type: 'rangeOutside',
    range: [30, 60],
    data: {
      field: 'value',
      row: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
    },
    label: 'Selected result',
  },
);
