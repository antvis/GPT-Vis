import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'connector-line-baseline',
  { type: 'line', data: timeValues },
  { type: 'connector', data: [{ time: 2 }, { time: 4 }], label: 'Change' },
);
