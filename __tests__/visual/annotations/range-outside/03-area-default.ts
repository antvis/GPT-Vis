import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'range-outside-area-default',
  { type: 'area', data: timeValues },
  { type: 'rangeOutside', range: [30, 60] },
);
