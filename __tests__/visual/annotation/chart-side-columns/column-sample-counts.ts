import { annotated } from '../../fixture';

export default annotated(
  {
    type: 'column',
    data: [
      { category: 'East', value: 12, samples: 340 },
      { category: 'West', value: 16, samples: 510 },
    ],
  },
  { type: 'sideColumns', columns: [{ field: 'samples', title: 'Samples' }] },
);
