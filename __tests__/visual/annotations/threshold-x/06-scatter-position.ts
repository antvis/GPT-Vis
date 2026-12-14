import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'threshold-x-scatter-position',
  { type: 'scatter', data: scatterValues },
  { type: 'thresholdX', threshold: 2 },
);
