import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'line',
    compact: true,
    data: [4, 7, 9, 14, 8, 3, 5].map((value, i) => ({ time: `Day ${i + 1}`, value })),
  },
  { tooltipAt: { x: 230, y: 70 } },
);
