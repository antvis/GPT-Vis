import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'rangeY-default',
  { type: 'scatter', data: scatterValues },
  { type: 'rangeY', range: [30, 60] },
);
