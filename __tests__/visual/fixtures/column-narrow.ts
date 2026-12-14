import { fixture } from '../fixture';

export const columnNarrow = fixture(
  'column-narrow',
  {
    type: 'column',
    data: [
      { category: 'Consumer Electronics', value: 186 },
      { category: 'Home and Kitchen', value: 142 },
      { category: 'Beauty and Personal Care', value: 128 },
      { category: 'Sports and Outdoors', value: 116 },
      { category: 'Books and Learning', value: 94 },
      { category: 'Pet Supplies', value: 83 },
      { category: 'Automotive Accessories', value: 76 },
      { category: 'Office Equipment', value: 68 },
    ],
    title: 'Revenue by Detailed Product Category',
    axisXTitle: 'Product Category',
    axisYTitle: 'Revenue (10K USD)',
  },
  { narrow: true },
);
