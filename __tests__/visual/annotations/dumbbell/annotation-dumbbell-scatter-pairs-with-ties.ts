import { annotated } from '../../fixture';

export default annotated(
  {
    type: 'scatter',
    data: [
      { x: 24, y: 'East', group: 'Before' },
      { x: 28, y: 'East', group: 'After' },
      { x: 36, y: 'West', group: 'Before' },
      { x: 36, y: 'West', group: 'After' },
    ],
  },
  { type: 'dumbbell' },
);
