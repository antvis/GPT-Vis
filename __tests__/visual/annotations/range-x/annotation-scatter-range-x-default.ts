import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  { type: 'scatter', data: scatterValues },
  { type: 'rangeX', range: [2, 5] },
);
