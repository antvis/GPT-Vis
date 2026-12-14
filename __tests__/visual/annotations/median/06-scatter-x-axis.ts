import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'median-scatter-x-axis',
  { type: 'scatter', data: scatterValues },
  { type: 'median', axis: 'x' },
);
