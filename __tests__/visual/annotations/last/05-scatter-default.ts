import { annotated } from '../../fixture';
import { unorderedScatterValues } from '../../fixture-data';

export default annotated(
  'last-scatter-default',
  { type: 'scatter', data: unorderedScatterValues },
  { type: 'last' },
);
