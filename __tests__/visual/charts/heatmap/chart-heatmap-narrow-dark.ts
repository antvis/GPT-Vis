import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'heatmap',
    title: 'Seats occupied',
    data: [
      { row: 'North Campus', column: 'Early morning', value: 12 },
      { row: 'North Campus', column: 'Late morning', value: 44 },
      { row: 'North Campus', column: 'Afternoon', value: 58 },
      { row: 'North Campus', column: 'Evening', value: 27 },
      { row: 'Central Campus', column: 'Early morning', value: 19 },
      { row: 'Central Campus', column: 'Late morning', value: 65 },
      {
        row: 'Central Campus',
        column: 'Afternoon',
        value: 78,
        label: '78 seats\nReview room allocation',
      },
      { row: 'Central Campus', column: 'Evening', value: 48 },
      { row: 'West Campus', column: 'Early morning', value: 0 },
      { row: 'West Campus', column: 'Late morning', value: 28 },
      { row: 'West Campus', column: 'Afternoon', value: 49 },
      { row: 'West Campus', column: 'Evening', value: 31 },
    ],
  },
  { narrow: true, theme: 'dark' },
);
