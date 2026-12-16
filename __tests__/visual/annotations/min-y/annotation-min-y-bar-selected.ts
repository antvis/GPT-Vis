import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'bar', data: categoryValues },
  {
    type: 'minY',
    data: [{ category: 'B' }, { category: 'C' }, { category: 'D' }, { category: 'E' }],
  },
);
