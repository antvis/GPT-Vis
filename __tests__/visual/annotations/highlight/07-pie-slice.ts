import { annotated } from '../../fixture';
import { categoryValues, highlightStyle } from '../../fixture-data';

export default annotated(
  'highlight-pie-slice',
  { type: 'pie', data: categoryValues, innerRadius: 0.5 },
  { type: 'highlight', data: { category: 'D' }, style: highlightStyle },
);
