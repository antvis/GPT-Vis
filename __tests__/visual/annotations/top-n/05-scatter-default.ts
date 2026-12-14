import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'top-n-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'topN', n: 2 },
);
