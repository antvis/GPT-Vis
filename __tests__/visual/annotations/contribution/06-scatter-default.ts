import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'contribution-scatter-default',
  { type: 'scatter', data: scatterValues },
  { type: 'contribution', data: [{ x: 4 }, { x: 8 }] },
);
