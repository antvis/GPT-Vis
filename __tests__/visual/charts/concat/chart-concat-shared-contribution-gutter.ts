import { fixture } from '../../fixture';

const data = [
  { category: 'Online', value: 60 },
  { category: 'Retail', value: 40 },
];

export default fixture(
  {
    type: 'concat',
    shareScales: ['value'],
    charts: [
      {
        type: 'bar',
        title: 'With contribution label',
        data,
        annotations: [
          { type: 'contribution', data: [{ category: 'Online' }, { category: 'Retail' }] },
        ],
      },
      { type: 'bar', title: 'Same values, no annotation', data },
    ],
  },
  { viewport: { width: 920, height: 340 } },
);
