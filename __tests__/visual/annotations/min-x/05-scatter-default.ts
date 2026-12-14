import { annotated } from '../../fixture';
import { unorderedScatterValues } from '../../fixture-data';

export default annotated(
  'min-x-scatter-default',
  { type: 'scatter', data: unorderedScatterValues },
  { type: 'minX' },
);
