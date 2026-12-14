import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'highlight-column-baseline',
  { type: 'column', data: categoryValues },
  { type: 'highlight', data: [{ category: 'B' }, { category: 'F' }], label: 'Selected' },
);
