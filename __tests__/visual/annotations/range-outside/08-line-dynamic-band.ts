import { annotated } from '../../fixture';
import { highlightStyle, timeBand, timeValues } from '../../fixture-data';

export default annotated(
  'range-outside-dynamic-band',
  { type: 'line', data: timeValues },
  { type: 'rangeOutside', range: timeBand, style: highlightStyle },
);
