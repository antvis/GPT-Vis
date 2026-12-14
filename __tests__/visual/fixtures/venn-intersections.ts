import { fixture } from '../fixture';

export const vennIntersections = fixture('venn-intersections', {
  type: 'venn',
  data: [
    { sets: 'A', value: 3500, label: 'Bought Phone' },
    { sets: 'B', value: 2800, label: 'Bought Earphones' },
    { sets: 'C', value: 2200, label: 'Bought Charger' },
    { sets: 'A,B', value: 1500 },
    { sets: 'A,C', value: 1200 },
    { sets: 'B,C', value: 800 },
    { sets: 'A,B,C', value: 600 },
  ],
  title: 'User Purchase Behavior Intersection',
});
