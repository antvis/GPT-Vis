import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'range-scatter-baseline',
  { type: 'scatter', data: scatterValues },
  { type: 'range', data: { x: [2, 6], y: [35, 90] }, label: 'Review area' },
);
