import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'range-inside-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'rangeInside', range: [30, 60] },
);
