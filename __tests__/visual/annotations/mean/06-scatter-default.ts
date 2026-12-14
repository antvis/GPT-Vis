import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'mean-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'mean' },
);
