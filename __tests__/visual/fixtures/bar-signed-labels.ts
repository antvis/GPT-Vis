import { fixture } from '../fixture';

export const barSignedLabels = fixture('bar-signed-labels', {
  type: 'bar',
  data: [
    { category: 'East', value: 8.45 },
    { category: 'North', value: 4.2 },
    { category: 'Central', value: 0.35 },
    { category: 'South', value: -3.75 },
    { category: 'West', value: -6.8 },
  ],
  title: 'Regional Sales Change',
  axisYTitle: 'Sales Change (10k CNY)',
  label: { format: '+.2f' },
});
