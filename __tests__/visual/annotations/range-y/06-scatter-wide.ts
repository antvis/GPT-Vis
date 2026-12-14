import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'range-y-scatter-wide',
  { type: 'scatter', data: scatterValues },
  { type: 'rangeY', range: [20, 90] },
);
