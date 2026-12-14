import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'max-y-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'maxY' },
);
