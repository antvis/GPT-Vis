import { annotated } from '../../fixture';
import { highlightStyle, timeBand, timeValues } from '../../fixture-data';

export default annotated(
  'range-inside-dynamic-band',
  { type: 'line', data: timeValues },
  { type: 'rangeInside', range: timeBand, style: highlightStyle },
);
