import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'first-line-selected',
  { type: 'line', data: timeValues },
  { type: 'first', data: [{ time: 2 }, { time: 3 }, { time: 4 }, { time: 5 }] },
);
