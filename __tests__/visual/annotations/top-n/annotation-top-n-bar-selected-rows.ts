import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'bar', data: categoryValues },
  {
    type: 'topN',
    n: 1,
    data: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
  },
);
