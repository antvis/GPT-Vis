import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'thresholdX-default',
  { type: 'scatter', data: scatterValues },
  { type: 'thresholdX', threshold: 4 },
);
