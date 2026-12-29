import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated(
  { type: 'bar', data: categoryValues },
  { type: 'rangeY', range: [30, 60], highlight: true, style: { fill: '#d93451' } },
);
