import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'text-column-baseline',
  { type: 'column', data: categoryValues },
  { type: 'text', data: { category: 'D' }, label: 'Reviewed' },
);
