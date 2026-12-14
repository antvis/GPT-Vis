import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'median-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'median' },
);
