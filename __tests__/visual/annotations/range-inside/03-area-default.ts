import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'range-inside-area-default',
  { type: 'area', data: timeValues },
  { type: 'rangeInside', range: [30, 60] },
);
