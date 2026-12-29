import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'concat',
    charts: [
      {
        type: 'line',
        title: 'Orders',
        data: [
          { time: 'Jan', value: 95 },
          { time: 'Feb', value: 120 },
          { time: 'Mar', value: 85 },
        ],
      },
      {
        type: 'pie',
        title: 'Order mix',
        innerRadius: 0.58,
        data: [
          { category: 'Online', value: 162 },
          { category: 'Retail', value: 90 },
          { category: 'Partners', value: 48 },
        ],
      },
    ],
  },
  { viewport: { width: 300, height: 640 } },
);
