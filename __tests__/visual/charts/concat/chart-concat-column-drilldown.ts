import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'concat',
    shareScales: ['value'],
    charts: [
      {
        type: 'column',
        title: 'Change by region',
        axisYTitle: 'Sales change ($k)',
        data: [
          { category: 'East', value: -48 },
          { category: 'West', value: 25 },
          { category: 'North', value: -10 },
        ],
        annotations: [{ type: 'highlight', data: { category: 'East' } }],
      },
      {
        type: 'column',
        title: 'East region by product',
        axisYTitle: 'Sales change ($k)',
        data: [
          { category: 'Online subscription', value: -43 },
          { category: 'Hardware', value: -12 },
          { category: 'Services', value: 7 },
        ],
      },
    ],
  },
  { viewport: { width: 760, height: 360 } },
);
