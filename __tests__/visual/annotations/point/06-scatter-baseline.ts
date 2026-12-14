import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'point-scatter-baseline',
  { type: 'scatter', data: scatterValues },
  { type: 'point', data: { x: 4 }, label: 'Check' },
);
