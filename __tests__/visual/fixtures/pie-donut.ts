import { fixture } from '../fixture';

export const pieDonut = fixture('pie-donut', {
  type: 'pie',
  data: [
    { category: 'Cloud', value: 300 },
    { category: 'Other', value: 20 },
  ],
  innerRadius: 0.6,
  title: 'Enterprise IT Budget Allocation',
  label: { format: '.2%' },
});
