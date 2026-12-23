import { fixture } from '../../fixture';

const data = [
  { time: 'Jan', value: 20 },
  { time: 'Feb', value: 40 },
  { time: 'Mar', value: 35 },
];

export default fixture(
  {
    type: 'concat',
    shareScales: ['value'],
    charts: [
      {
        type: 'line',
        title: 'Reference range',
        data,
        annotations: [{ type: 'rangeInside', range: [0, 100] }],
      },
      { type: 'line', title: 'Same values, no annotation', data },
    ],
  },
  { viewport: { width: 840, height: 380 } },
);
