import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'range-x-area-wide',
  { type: 'area', data: timeValues },
  { type: 'rangeX', range: [1, 7] },
);
