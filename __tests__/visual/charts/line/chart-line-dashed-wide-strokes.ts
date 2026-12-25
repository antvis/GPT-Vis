import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'line',
    data: [2, 5, 7, 8].flatMap((value, index) => [
      { time: `Q${index + 1}`, group: 'Actual', value },
      { time: `Q${index + 1}`, group: 'Baseline', value: 4 },
    ]),
    style: { series: { Baseline: { line: { type: 'dashed' } } } },
  },
  { theme: 'pop' },
);
