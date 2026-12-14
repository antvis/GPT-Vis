import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'column', data: categoryValues },
  { type: 'range', data: { category: ['B', 'F'], value: [35, 90] }, label: 'Review area' },
);
