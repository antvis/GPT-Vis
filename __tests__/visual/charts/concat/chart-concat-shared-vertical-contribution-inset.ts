import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'concat',
    shareScales: ['value'],
    charts: [
      {
        type: 'column',
        title: 'Revenue by channel',
        label: false,
        data: [
          { category: 'Online', value: 60 },
          { category: 'Retail', value: 40 },
        ],
        annotations: [
          { type: 'contribution', data: [{ category: 'Online' }, { category: 'Retail' }] },
        ],
      },
      {
        type: 'line',
        title: 'Monthly revenue',
        data: [
          { time: 'Jan', value: 60 },
          { time: 'Feb', value: 40 },
        ],
      },
    ],
  },
  { viewport: { width: 840, height: 380 } },
);
