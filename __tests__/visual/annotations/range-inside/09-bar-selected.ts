import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'range-inside-selected',
  { type: 'bar', data: categoryValues },
  {
    type: 'rangeInside',
    range: [30, 60],
    data: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
    label: 'Scoped results',
  },
);
