import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  'contribution-pie-single',
  { type: 'pie', data: categoryValues },
  { type: 'contribution', data: { category: 'D' } },
);
