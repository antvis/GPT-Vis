import { fixture } from '../fixture';

export const tableNumeric = fixture('table-numeric', {
  type: 'table',
  data: [
    {
      Product: 'Smartphone',
      Region: 'East China',
      Sales: 'Amount 4580',
      YoY: 'Growth 23.5%',
      Rank: 1,
    },
    {
      Product: 'Laptop',
      Region: 'South China',
      Sales: 'Amount 3200',
      YoY: 'Growth 15.8%',
      Rank: 2,
    },
    {
      Product: 'Tablet',
      Region: 'North China',
      Sales: 'Amount 2100',
      YoY: 'Growth 8.2%',
      Rank: 3,
    },
    {
      Product: 'Smart Watch',
      Region: 'Southwest',
      Sales: 'Amount 1850',
      YoY: 'Growth 42.1%',
      Rank: 4,
    },
    {
      Product: 'Wireless Earbuds',
      Region: 'Central China',
      Sales: 'Amount 1520',
      YoY: 'Growth 31.6%',
      Rank: 5,
    },
  ],
  title: '2024 Q1 Sales Report',
});
