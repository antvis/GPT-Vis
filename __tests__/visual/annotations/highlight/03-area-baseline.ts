import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'highlight-area-baseline',
  { type: 'area', data: timeValues },
  { type: 'highlight', data: [{ time: 2 }, { time: 6 }], label: 'Selected' },
);
