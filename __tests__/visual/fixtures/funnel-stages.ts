import { fixture } from '../fixture';

export const funnelStages = fixture('funnel-stages', {
  type: 'funnel',
  data: [
    { category: 'Browse Products', value: 100000 },
    { category: 'Add to Cart', value: 45000 },
    { category: 'Submit Order', value: 25000 },
    { category: 'Complete Payment', value: 18000 },
    { category: 'Confirm Receipt', value: 15000 },
  ],
  title: 'E-commerce User Conversion Funnel',
});
