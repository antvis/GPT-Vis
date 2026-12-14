import { annotated } from '../../fixture';
import { unorderedScatterValues } from '../../fixture-data';

export default annotated(
  'first-scatter-default',
  { type: 'scatter', data: unorderedScatterValues },
  { type: 'first' },
);
