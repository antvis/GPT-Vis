import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'text-scatter-baseline',
  { type: 'scatter', data: scatterValues },
  { type: 'text', data: { x: 4 }, label: 'Reviewed' },
);
