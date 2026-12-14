import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'range-y-area-default',
  { type: 'area', data: timeValues },
  { type: 'rangeY', range: [30, 60] },
);
