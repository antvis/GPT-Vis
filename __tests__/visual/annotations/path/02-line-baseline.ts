import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'path-line-baseline',
  { type: 'line', data: timeValues },
  { type: 'path', data: [{ time: 2 }, { time: 4 }, { time: 6 }], label: 'Reference path' },
);
