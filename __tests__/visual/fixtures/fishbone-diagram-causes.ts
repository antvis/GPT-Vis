import { fixture } from '../fixture';

export const fishboneDiagramCauses = fixture('fishbone-diagram-causes', {
  type: 'fishbone-diagram',
  title: 'Product Profit Below Target',
  data: {
    name: 'Product Profit Below Target',
    children: [
      {
        name: 'Problem Description & Analysis',
        children: [
          { name: 'Brand Sales Analysis' },
          { name: 'Market Size Assessment' },
          { name: 'Brand Market Share Analysis' },
          { name: 'Total Contribution Margin Calculation' },
        ],
      },
      {
        name: 'Brand Positioning Strategy',
        children: [
          { name: 'Packaging Design' },
          { name: 'Brand Name Selection' },
          { name: 'Pricing Strategy' },
          { name: 'Product Specification Definition' },
        ],
      },
      {
        name: 'Distribution Channel Management',
        children: [
          { name: 'Regional Distribution' },
          { name: 'Channel Selection' },
          { name: 'Customer Type Classification' },
          { name: 'Sales Staff Coverage' },
        ],
      },
      {
        name: 'Market Awareness Improvement',
        children: [
          { name: 'Regional Weight Analysis' },
          { name: 'Media Mix Strategy' },
          { name: 'Advertising Budget' },
          { name: 'Quality Awareness Enhancement' },
        ],
      },
      {
        name: 'Trial Purchase Strategy',
        children: [
          { name: 'In-Store Display Effect' },
          { name: 'Promotion Format Design' },
          { name: 'Promotion Timing Selection' },
          { name: 'Supply Assurance Measures' },
        ],
      },
      {
        name: 'Repeat Purchase Strategy',
        children: [
          { name: 'Consumer Profile Management' },
          { name: 'Usage Occasion Analysis' },
          { name: 'Usage Frequency Tracking' },
          { name: 'Product-Related Return Handling' },
        ],
      },
    ],
  },
});
