import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'bottom-n-bar-selected-rows',
  { type: 'bar', data: categoryValues },
  {
    type: 'bottomN',
    n: 1,
    data: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
  },
);
