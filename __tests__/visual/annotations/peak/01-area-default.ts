import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'peak-default',
  { type: 'area', data: timeValues },
  { type: 'peak', minProminence: 10, minDistance: 2 },
);
