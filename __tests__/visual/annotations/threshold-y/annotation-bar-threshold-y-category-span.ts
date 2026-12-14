import { annotated } from '../../fixture';
import { categoryValues, lineStyle } from '../../fixture-data';

export default annotated(
  { type: 'bar', data: categoryValues },
  { type: 'thresholdY', threshold: 55, span: ['B', 'F'], style: lineStyle },
);
