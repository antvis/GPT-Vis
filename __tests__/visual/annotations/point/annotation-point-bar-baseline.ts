import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'bar', data: categoryValues },
  { type: 'point', data: { category: 'D' }, label: 'Check' },
);
