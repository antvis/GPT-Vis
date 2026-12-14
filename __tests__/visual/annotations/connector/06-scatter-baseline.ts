import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'connector-scatter-baseline',
  { type: 'scatter', data: scatterValues },
  { type: 'connector', data: [{ x: 2 }, { x: 4 }], label: 'Change' },
);
