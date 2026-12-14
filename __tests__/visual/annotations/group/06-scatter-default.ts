import { annotated } from '../../fixture';

export default annotated(
  'group-scatter-default',
  {
    type: 'scatter',
    data: [
      { x: 1, y: 24, group: 'Actual' },
      { x: 1, y: 24.4, group: 'Budget' },
      { x: 2, y: 58, group: 'Actual' },
      { x: 2, y: 44.8, group: 'Budget' },
      { x: 3, y: 31, group: 'Actual' },
      { x: 3, y: 28.6, group: 'Budget' },
      { x: 4, y: 76, group: 'Actual' },
      { x: 4, y: 55.6, group: 'Budget' },
      { x: 5, y: 29, group: 'Actual' },
      { x: 5, y: 27.4, group: 'Budget' },
      { x: 6, y: 54, group: 'Actual' },
      { x: 6, y: 42.4, group: 'Budget' },
      { x: 7, y: 36, group: 'Actual' },
      { x: 7, y: 31.6, group: 'Budget' },
      { x: 8, y: 140, group: 'Actual' },
      { x: 8, y: 94, group: 'Budget' },
    ],
  },
  { type: 'group', data: { group: 'Actual' } },
);
