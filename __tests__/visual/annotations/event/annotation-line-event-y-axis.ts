import { annotated } from '../../fixture';
import { lineStyle, timeValues } from '../../fixture-data';

export default annotated(
  { type: 'line', data: timeValues },
  { type: 'event', data: { value: 48 }, axis: 'y', label: 'Readout', style: lineStyle },
);
