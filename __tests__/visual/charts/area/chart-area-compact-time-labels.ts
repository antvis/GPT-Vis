import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'area',
    compact: true,
    title: 'Weekly orders',
    axisYTitle: 'Count',
    axisXLabel: true,
    data: [20, 32, 29, 36, 45, 40, 52].map((value, i) => ({ time: `Day ${i + 1}`, value })),
  },
  { viewport: { width: 300, height: 140 } },
);
