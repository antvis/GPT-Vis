import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'valley-line-prominent',
  { type: 'line', data: timeValues },
  { type: 'valley', minProminence: 30, minDistance: 3 },
);
