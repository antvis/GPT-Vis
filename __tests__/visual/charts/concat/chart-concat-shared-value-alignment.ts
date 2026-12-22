import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'concat',
    shareScales: ['value'],
    charts: [
      {
        type: 'column',
        title: 'Profit by channel',
        subtitle: 'First quarter, in thousands',
        data: [
          { category: 'Retail', value: -30 },
          { category: 'Online subscriptions', value: 40 },
        ],
      },
      {
        type: 'line',
        title: 'Monthly profit',
        data: [
          { time: 'Jan', value: -10, group: 'Retail' },
          { time: 'Feb', value: 0, group: 'Retail' },
          { time: 'Mar', value: -20, group: 'Retail' },
          { time: 'Jan', value: 25, group: 'Online' },
          { time: 'Feb', value: 5, group: 'Online' },
          { time: 'Mar', value: 10, group: 'Online' },
        ],
      },
    ],
  },
  { viewport: { width: 760, height: 360 } },
);
