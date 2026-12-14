import { fixture } from '../fixture';

export const radarProfiles = fixture(
  'radar-profiles',
  {
    type: 'radar',
    data: [
      { name: 'Performance', value: 95, group: 'iPhone 16' },
      { name: 'Camera', value: 92, group: 'iPhone 16' },
      { name: 'Battery Life', value: 78, group: 'iPhone 16' },
      { name: 'Display', value: 88, group: 'iPhone 16' },
      { name: 'Price-Performance', value: 65, group: 'iPhone 16' },
      { name: 'Ecosystem', value: 96, group: 'iPhone 16' },
      { name: 'Performance', value: 93, group: 'Galaxy S24' },
      { name: 'Camera', value: 90, group: 'Galaxy S24' },
      { name: 'Battery Life', value: 82, group: 'Galaxy S24' },
      { name: 'Display', value: 92, group: 'Galaxy S24' },
      { name: 'Price-Performance', value: 78, group: 'Galaxy S24' },
      { name: 'Ecosystem', value: 80, group: 'Galaxy S24' },
      { name: 'Performance', value: 90, group: 'Mate 60' },
      { name: 'Camera', value: 88, group: 'Mate 60' },
      { name: 'Battery Life', value: 85, group: 'Mate 60' },
      { name: 'Display', value: 86, group: 'Mate 60' },
      { name: 'Price-Performance', value: 82, group: 'Mate 60' },
      { name: 'Ecosystem', value: 75, group: 'Mate 60' },
    ],
    title: 'Three Flagship Phones Multi-Dimensional Rating',
  },
  { theme: 'academy' },
);
