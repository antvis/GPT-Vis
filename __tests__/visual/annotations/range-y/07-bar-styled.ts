import { annotated } from '../../fixture';
import { categoryValues, rangeStyle } from '../../fixture-data';

export default annotated(
  'range-y-styled',
  { type: 'bar', data: categoryValues },
  { type: 'rangeY', range: [30, 60], label: 'Target range', style: rangeStyle },
);
