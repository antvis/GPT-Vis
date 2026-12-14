import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'text-area-baseline',
  { type: 'area', data: timeValues },
  { type: 'text', data: { time: 4 }, label: 'Reviewed' },
);
