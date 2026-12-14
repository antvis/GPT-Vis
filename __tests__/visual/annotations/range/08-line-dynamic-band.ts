import { annotated } from '../../fixture';
import { rangeStyle, timeBand, timeValues } from '../../fixture-data';

export default annotated(
  'range-dynamic-band',
  { type: 'line', data: timeValues },
  { type: 'range', range: timeBand, style: rangeStyle, label: 'Expected band' },
);
