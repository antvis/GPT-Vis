import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'rangeX-default',
  { type: 'area', data: timeValues },
  { type: 'rangeX', range: [2, 5] },
);
