import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'point-line-baseline',
  { type: 'line', data: timeValues },
  { type: 'point', data: { time: 4 }, label: 'Check' },
);
