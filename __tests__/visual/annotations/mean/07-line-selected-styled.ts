import { annotated } from '../../fixture';
import { lineStyle, timeValues } from '../../fixture-data';

export default annotated(
  'mean-selected-styled',
  { type: 'line', data: timeValues },
  { type: 'mean', data: [{ time: 2 }, { time: 4 }], label: 'Selected mean', style: lineStyle },
);
