import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'peak-line-default',
  { type: 'line', data: timeValues },
  { type: 'peak', minProminence: 10, minDistance: 2 },
);
