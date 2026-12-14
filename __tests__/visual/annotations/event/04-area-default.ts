import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'event-area-default',
  { type: 'area', data: timeValues },
  { type: 'event', data: { time: 4 } },
);
