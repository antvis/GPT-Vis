import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'facet',
    by: 'region',
    chart: { type: 'area', stack: true },
    data: ['East', 'West'].flatMap((region, i) =>
      [1, 2, 3, 4].flatMap((time) => [
        { region, time, value: 10 + i * 6 + time * 3, group: 'Paid' },
        { region, time, value: 20 - i * 4 - time * 2, group: 'Organic' },
      ]),
    ),
  },
  { viewport: { width: 760, height: 320 } },
);
