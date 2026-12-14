import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'max-y-column-selected',
  { type: 'column', data: categoryValues },
  {
    type: 'maxY',
    data: [{ category: 'B' }, { category: 'C' }, { category: 'D' }, { category: 'E' }],
  },
);
