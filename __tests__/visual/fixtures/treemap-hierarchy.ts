import { fixture } from '../fixture';

export const treemapHierarchy = fixture('treemap-hierarchy', {
  type: 'treemap',
  data: [
    {
      name: 'Software',
      value: 2800,
      children: [
        { name: 'Microsoft', value: 1200 },
        { name: 'Oracle', value: 500 },
        { name: 'SAP', value: 400 },
        { name: 'Salesforce', value: 700 },
      ],
    },
    {
      name: 'Hardware',
      value: 2200,
      children: [
        { name: 'Apple', value: 1500 },
        { name: 'Dell', value: 400 },
        { name: 'Lenovo', value: 300 },
      ],
    },
    {
      name: 'Semiconductors',
      value: 1800,
      children: [
        { name: 'NVIDIA', value: 900 },
        { name: 'TSMC', value: 600 },
        { name: 'Intel', value: 300 },
      ],
    },
    {
      name: 'Internet',
      value: 3200,
      children: [
        { name: 'Google', value: 1100 },
        { name: 'Amazon', value: 1200 },
        { name: 'Meta', value: 900 },
      ],
    },
  ],
  title: 'Tech Market Cap',
});
