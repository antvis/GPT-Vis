import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'range-outside-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'rangeOutside', range: [30, 60] },
);
