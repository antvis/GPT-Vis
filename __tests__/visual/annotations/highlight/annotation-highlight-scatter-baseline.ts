import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  { type: 'scatter', data: scatterValues },
  { type: 'highlight', data: [{ x: 2 }, { x: 6 }], label: 'Selected' },
);
