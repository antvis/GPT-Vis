import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  { type: 'area', data: timeValues },
  { type: 'path', data: [{ time: 2 }, { time: 4 }, { time: 6 }], label: 'Reference path' },
);
