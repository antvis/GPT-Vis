import { fixture } from '../../fixture';

export default fixture({
  type: 'line',
  data: [12, 16, 13, 19, 21, 18, 23].flatMap((value, index) => [
    { time: `Day ${index + 1}`, group: 'Actual', value },
    { time: `Day ${index + 1}`, group: 'Forecast', value: 9 + index },
    { time: `Day ${index + 1}`, group: 'Target', value: 26 },
  ]),
  style: {
    mark: { line: { type: 'dotted' } },
    series: { Actual: { line: { type: 'solid' } }, Forecast: { line: { type: 'dashed' } } },
  },
});
