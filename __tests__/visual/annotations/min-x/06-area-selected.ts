import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'min-x-area-selected',
  { type: 'area', data: timeValues },
  { type: 'minX', data: [{ time: 2 }, { time: 3 }, { time: 4 }, { time: 5 }] },
);
