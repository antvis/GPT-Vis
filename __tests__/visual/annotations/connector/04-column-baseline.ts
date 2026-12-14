import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'connector-column-baseline',
  { type: 'column', data: categoryValues },
  { type: 'connector', data: [{ category: 'B' }, { category: 'D' }], label: 'Change' },
);
