import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'facet',
    by: 'segment',
    chart: { type: 'bar' },
    data: [
      {
        segment: 'Customers who ordered more than once this quarter',
        category: 'North',
        value: 34,
      },
      { segment: 'Customers who ordered more than once this quarter', category: 'West', value: 42 },
      { segment: 'First order', category: 'West', value: 26 },
    ],
  },
  { viewport: { width: 320, height: 620 } },
);
