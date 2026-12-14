import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'column', data: categoryValues },
  { type: 'contribution', data: [{ category: 'D' }, { category: 'H' }] },
);
