import { annotated } from '../../fixture';
import { crossingValues } from '../../fixture-data';

export default annotated(
  'crossing-default',
  { type: 'line', data: crossingValues },
  { type: 'crossing', threshold: 55, direction: 'both' },
);
