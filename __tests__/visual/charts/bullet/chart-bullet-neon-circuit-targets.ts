import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'bullet',
    compact: true,
    axisXLabel: true,
    legend: true,
    data: [
      { category: 'North', measures: [85], targets: [65] },
      { category: 'South', measures: [48], targets: [72] },
      { category: 'West', measures: [60], targets: [60] },
    ],
  },
  { theme: 'neon-circuit', viewport: { width: 360, height: 150 } },
);
