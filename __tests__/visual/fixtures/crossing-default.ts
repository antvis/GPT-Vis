import { annotated } from '../fixture';

export const crossingDefault = annotated(
  'crossing-default',
  {
    type: 'line',
    data: [
      { time: 1, value: 25 },
      { time: 2, value: 45 },
      { time: 3, value: 75 },
      { time: 4, value: 65 },
      { time: 5, value: 35 },
      { time: 6, value: 20 },
    ],
  },
  { type: 'crossing', threshold: 55, direction: 'both' },
);
