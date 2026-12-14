import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'valley-area-default',
  { type: 'area', data: timeValues },
  { type: 'valley', minProminence: 10, minDistance: 2 },
);
