import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'target-path',
  { type: 'column', data: categoryValues },
  {
    type: 'target',
    data: [
      { category: 'A', value: 35 },
      { category: 'B', value: 42 },
      { category: 'C', value: 50 },
      { category: 'D', value: 46 },
      { category: 'E', value: 60 },
      { category: 'F', value: 65 },
      { category: 'G', value: 72 },
      { category: 'H', value: 80 },
    ],
  },
);
