import { annotated } from '../../fixture';
import { unorderedScatterValues } from '../../fixture-data';

export default annotated(
  'max-x-scatter-selected',
  { type: 'scatter', data: unorderedScatterValues },
  { type: 'maxX', data: [{ x: 1 }, { x: 8 }, { x: 2 }, { x: 3 }] },
);
