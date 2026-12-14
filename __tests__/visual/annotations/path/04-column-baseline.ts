import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'path-column-baseline',
  { type: 'column', data: categoryValues },
  {
    type: 'path',
    data: [{ category: 'B' }, { category: 'D' }, { category: 'F' }],
    label: 'Reference path',
  },
);
