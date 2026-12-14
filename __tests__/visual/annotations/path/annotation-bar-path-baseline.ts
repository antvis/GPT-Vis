import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'bar', data: categoryValues },
  {
    type: 'path',
    data: [{ category: 'B' }, { category: 'D' }, { category: 'F' }],
    label: 'Reference path',
  },
);
