import { annotated } from '../../fixture';
import { unorderedScatterValues } from '../../fixture-data';

export default annotated(
  'maxX-default',
  { type: 'scatter', data: unorderedScatterValues },
  { type: 'maxX' },
);
