import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'highlight-bar-baseline',
  { type: 'bar', data: categoryValues },
  { type: 'highlight', data: [{ category: 'B' }, { category: 'F' }], label: 'Selected' },
);
