import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'area',
    mini: true,
    title: 'Weekly orders',
    axisYTitle: 'Count',
    data: [20, 32, 29, 36, 45, 40, 52].map((value, i) => ({ time: `Day ${i + 1}`, value })),
  },
  { viewport: { width: 300, height: 140 } },
);
