import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'threshold-highlight-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'thresholdHighlight', threshold: 55, direction: 'above' },
);
