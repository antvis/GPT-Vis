import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'min-y-bar-selected',
  { type: 'bar', data: categoryValues },
  {
    type: 'minY',
    data: [{ category: 'B' }, { category: 'C' }, { category: 'D' }, { category: 'E' }],
  },
);
