import { annotated } from '../fixture';

export const maxXDefault = annotated(
  'maxX-default',
  {
    type: 'scatter',
    data: [
      { x: 4, y: 76 },
      { x: 1, y: 24 },
      { x: 8, y: 140 },
      { x: 2, y: 58 },
      { x: 3, y: 31 },
      { x: 5, y: 29 },
      { x: 6, y: 54 },
      { x: 7, y: 36 },
    ],
  },
  { type: 'maxX' },
);
