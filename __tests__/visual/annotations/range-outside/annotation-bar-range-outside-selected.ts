import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'bar', data: categoryValues },
  {
    type: 'rangeOutside',
    range: [30, 60],
    data: [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }],
    label: 'Scoped results',
  },
);
