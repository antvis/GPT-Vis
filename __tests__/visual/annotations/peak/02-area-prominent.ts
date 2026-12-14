import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'peak-prominent',
  { type: 'area', data: timeValues },
  { type: 'peak', minProminence: 30, minDistance: 3 },
);
