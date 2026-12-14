import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'path-scatter-baseline',
  { type: 'scatter', data: scatterValues },
  { type: 'path', data: [{ x: 2 }, { x: 4 }, { x: 6 }], label: 'Reference path' },
);
