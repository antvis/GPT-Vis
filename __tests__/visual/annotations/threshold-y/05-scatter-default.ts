import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'threshold-y-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'thresholdY', threshold: 55 },
);
