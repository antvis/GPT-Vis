import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'waterfall',
    label: true,
    data: [
      { category: 'Start', value: 500 },
      ...[115, -112, 104, -120, 135, -110, 109, -132, 128, -117, 124, -110].map((value, i) => ({
        category: `M${i + 1}`,
        value,
      })),
      { category: 'End', isTotal: true },
    ],
  },
  { narrow: true },
);
