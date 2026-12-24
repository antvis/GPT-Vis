import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'concat',
    title: 'Store performance',
    subtitle: 'First quarter',
    style: { palette: ['#087966', '#d18b2f', '#4d77bd'] },
    charts: [
      {
        type: 'line',
        title: 'Monthly orders',
        data: [
          { time: 'Jan', value: 180 },
          { time: 'Feb', value: 165 },
          { time: 'Mar', value: 210 },
        ],
      },
      {
        type: 'pie',
        title: 'Order mix',
        innerRadius: 0.55,
        data: [
          { category: 'Retail', value: 225 },
          { category: 'Online', value: 330 },
        ],
      },
      {
        type: 'area',
        title: 'Active stores',
        data: [
          { time: 'Jan', value: 12 },
          { time: 'Feb', value: 14 },
          { time: 'Mar', value: 16 },
        ],
      },
      {
        type: 'scatter',
        title: 'Footfall vs. orders',
        data: [
          { x: 20, y: 8 },
          { x: 25, y: 10 },
          { x: 45, y: 12 },
          { x: 55, y: 24 },
        ],
      },
    ],
  },
  { viewport: { width: 800, height: 680 } },
);
