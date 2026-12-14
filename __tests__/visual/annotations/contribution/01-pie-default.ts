import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'contribution-default',
  { type: 'pie', data: categoryValues },
  { type: 'contribution', data: [{ category: 'D' }, { category: 'H' }] },
);
