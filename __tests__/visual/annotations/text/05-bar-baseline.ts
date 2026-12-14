import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'text-bar-baseline',
  { type: 'bar', data: categoryValues },
  { type: 'text', data: { category: 'D' }, label: 'Reviewed' },
);
