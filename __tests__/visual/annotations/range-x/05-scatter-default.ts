import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'range-x-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'rangeX', range: [2, 5] },
);
