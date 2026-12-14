import { fixture } from '../fixture';

export const dualAxesCombo = fixture('dual-axes-combo', {
  type: 'dual-axes',
  categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  series: [
    {
      type: 'column',
      axisYTitle: 'Sales (10K)',
      data: [820, 650, 780, 860, 920, 1350, 890, 850, 960, 1100, 2180, 1250],
    },
    {
      type: 'line',
      axisYTitle: 'Profit (%)',
      data: [12, 10, 13, 14, 15, 18, 14, 13, 15, 16, 22, 17],
    },
  ],
  title: 'Monthly Sales & Profit Rate',
  axisXTitle: 'Month',
});
