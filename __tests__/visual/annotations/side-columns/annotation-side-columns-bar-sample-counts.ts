import { annotated } from '../../fixture';

export default annotated(
  {
    type: 'bar',
    data: [
      { category: 'App', value: 42, sample: 1240 },
      { category: 'Web', value: 28, sample: 860 },
      { category: 'Email', value: 26, sample: 620 },
    ],
  },
  { type: 'sideColumns', columns: [{ field: 'sample', title: 'Sample' }] },
);
