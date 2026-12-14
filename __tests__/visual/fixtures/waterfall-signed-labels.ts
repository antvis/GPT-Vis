import { fixture } from '../fixture';

export const waterfallSignedLabels = fixture('waterfall-signed-labels', {
  type: 'waterfall',
  data: [
    { category: 'Opening', value: 120 },
    { category: 'Receipts', value: 65 },
    { category: 'Payments', value: -40 },
    { category: 'Closing', isTotal: true },
  ],
  title: 'Cash Balance Changes',
  axisYTitle: 'Amount (10k CNY)',
});
