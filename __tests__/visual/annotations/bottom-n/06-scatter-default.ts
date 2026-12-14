import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'bottom-n-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'bottomN', n: 2 },
);
