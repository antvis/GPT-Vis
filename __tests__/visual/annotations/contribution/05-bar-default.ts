import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'contribution-bar-default',
  { type: 'bar', data: categoryValues },
  { type: 'contribution', data: [{ category: 'D' }, { category: 'H' }] },
);
