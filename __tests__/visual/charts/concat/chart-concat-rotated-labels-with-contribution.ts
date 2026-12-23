import { fixture } from '../../fixture';

const data = Array.from({ length: 8 }, (_, i) => ({
  category: `Team ${i + 1} - Customer support`,
  value: i + 1,
}));

export default fixture(
  {
    type: 'concat',
    shareScales: ['value'],
    charts: [
      {
        type: 'column',
        axisXTitle: 'Department',
        label: false,
        data,
        annotations: [
          { type: 'contribution', data: data.slice(-2).map(({ category }) => ({ category })) },
        ],
      },
      {
        type: 'line',
        data: [
          { time: 'Jan', value: 2 },
          { time: 'Feb', value: 8 },
        ],
      },
    ],
  },
  { viewport: { width: 640, height: 360 } },
);
