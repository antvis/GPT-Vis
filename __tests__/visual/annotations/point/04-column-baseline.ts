import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'point-column-baseline',
  { type: 'column', data: categoryValues },
  { type: 'point', data: { category: 'D' }, label: 'Check' },
);
