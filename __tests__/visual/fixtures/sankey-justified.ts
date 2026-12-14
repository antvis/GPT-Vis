import { fixture } from '../fixture';

export const sankeyJustified = fixture('sankey-justified', {
  type: 'sankey',
  data: [
    { source: 'Coal', target: 'Electricity', value: 320 },
    { source: 'Coal', target: 'Steel', value: 180 },
    { source: 'Coal', target: 'Chemicals', value: 120 },
    { source: 'Oil', target: 'Transportation', value: 280 },
    { source: 'Oil', target: 'Chemicals', value: 150 },
    { source: 'Natural Gas', target: 'Electricity', value: 200 },
    { source: 'Natural Gas', target: 'Heating', value: 160 },
    { source: 'Natural Gas', target: 'Chemicals', value: 80 },
    { source: 'Hydro', target: 'Electricity', value: 180 },
    { source: 'Nuclear', target: 'Electricity', value: 100 },
    { source: 'Wind', target: 'Electricity', value: 90 },
    { source: 'Solar', target: 'Electricity', value: 60 },
  ],
  nodeAlign: 'justify',
  title: 'Global Energy Flow',
});
