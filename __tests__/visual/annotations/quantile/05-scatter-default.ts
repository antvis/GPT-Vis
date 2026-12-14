import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'quantile-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'quantile', p: 0.9 },
);
