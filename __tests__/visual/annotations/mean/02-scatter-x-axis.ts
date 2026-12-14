import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'mean-x-axis',
  { type: 'scatter', data: scatterValues },
  { type: 'mean', axis: 'x' },
);
