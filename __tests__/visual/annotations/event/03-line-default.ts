import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'event-line-default',
  { type: 'line', data: timeValues },
  { type: 'event', data: { time: 4 } },
);
