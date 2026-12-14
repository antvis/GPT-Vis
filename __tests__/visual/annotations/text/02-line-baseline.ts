import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'text-line-baseline',
  { type: 'line', data: timeValues },
  { type: 'text', data: { time: 4 }, label: 'Reviewed' },
);
