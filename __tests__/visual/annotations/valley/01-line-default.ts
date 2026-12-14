import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'valley-default',
  { type: 'line', data: timeValues },
  { type: 'valley', minProminence: 10, minDistance: 2 },
);
