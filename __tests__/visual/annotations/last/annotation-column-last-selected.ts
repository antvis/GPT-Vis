import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'column', data: categoryValues },
  {
    type: 'last',
    data: [{ category: 'B' }, { category: 'C' }, { category: 'D' }, { category: 'E' }],
  },
);
