import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  { type: 'line', data: timeValues },
  { type: 'contribution', data: [{ time: 4 }, { time: 8 }] },
);
