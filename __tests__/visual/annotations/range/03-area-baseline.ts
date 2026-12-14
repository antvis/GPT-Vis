import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'range-area-baseline',
  { type: 'area', data: timeValues },
  { type: 'range', data: { time: [2, 6], value: [35, 90] }, label: 'Review area' },
);
