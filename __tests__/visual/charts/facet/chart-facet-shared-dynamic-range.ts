import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'facet',
    by: 'region',
    chart: {
      type: 'line',
      annotations: [
        {
          type: 'range',
          range: [
            [1, 0, 90],
            [2, 5, 100],
          ],
        },
      ],
    },
    data: [
      { region: 'East', time: 1, value: 22 },
      { region: 'East', time: 2, value: 40 },
      { region: 'West', time: 2, value: 22 },
      { region: 'West', time: 3, value: 40 },
    ],
  },
  { viewport: { width: 840, height: 380 } },
);
