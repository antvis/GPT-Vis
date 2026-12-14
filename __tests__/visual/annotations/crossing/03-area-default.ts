import { annotated } from '../../fixture';
import { crossingValues } from '../../fixture-data';

export default annotated(
  'crossing-area-default',
  { type: 'area', data: crossingValues },
  { type: 'crossing', threshold: 55, direction: 'both' },
);
