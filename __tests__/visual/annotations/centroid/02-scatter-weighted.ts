import { annotated } from '../../fixture';

export default annotated(
  'centroid-scatter-weighted',
  {
    type: 'scatter',
    data: [
      { x: 1, y: 24, weight: 1 },
      { x: 2, y: 58, weight: 2 },
      { x: 3, y: 31, weight: 3 },
      { x: 4, y: 76, weight: 4 },
      { x: 5, y: 29, weight: 5 },
      { x: 6, y: 54, weight: 6 },
      { x: 7, y: 36, weight: 7 },
      { x: 8, y: 140, weight: 8 },
    ],
  },
  { type: 'centroid', weight: 'weight' },
);
