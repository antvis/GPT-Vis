import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'top-n-bar-selected-rows',
  { type: 'bar', data: categoryValues },
  {
    type: 'topN',
    n: 1,
    data: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
  },
);
