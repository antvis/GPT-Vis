import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'point-area-baseline',
  { type: 'area', data: timeValues },
  { type: 'point', data: { time: 4 }, label: 'Check' },
);
