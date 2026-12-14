import { fixture } from '../fixture';

export const columnGrouped = fixture('column-grouped', {
  type: 'column',
  data: [
    { category: 'China', value: 5.2, group: 2023 },
    { category: 'China', value: 5, group: 2024 },
    { category: 'USA', value: 2.5, group: 2023 },
    { category: 'USA', value: 2.8, group: 2024 },
    { category: 'Japan', value: 1.9, group: 2023 },
    { category: 'Japan', value: 1.2, group: 2024 },
    { category: 'Germany', value: -0.3, group: 2023 },
    { category: 'Germany', value: 0.4, group: 2024 },
    { category: 'India', value: 7.2, group: 2023 },
    { category: 'India', value: 6.8, group: 2024 },
    { category: 'South Korea', value: 1.4, group: 2023 },
    { category: 'South Korea', value: 2.2, group: 2024 },
  ],
  group: true,
  title: 'Six-Country GDP Growth Comparison',
  axisXTitle: 'Country',
  axisYTitle: 'GDP Growth (%)',
});
