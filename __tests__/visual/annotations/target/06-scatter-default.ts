import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'target-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'target', target: 65 },
);
