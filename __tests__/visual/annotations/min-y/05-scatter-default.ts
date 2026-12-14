import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'min-y-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'minY' },
);
