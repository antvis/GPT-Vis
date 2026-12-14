import type { Config } from '../fixture';

export const annualTrend = {
  type: 'line',
  data: [
    { time: 2015, value: 0.87 },
    { time: 2016, value: 0.99 },
    { time: 2017, value: 0.91 },
    { time: 2018, value: 0.83 },
    { time: 2019, value: 0.98 },
    { time: 2020, value: 1.02 },
    { time: 2021, value: 0.85 },
    { time: 2022, value: 0.89 },
    { time: 2023, value: 1.17 },
    { time: 2024, value: 1.29 },
  ],
  title: 'Temperature Anomaly Trend',
  axisXTitle: 'Year',
  axisYTitle: 'Anomaly (°C)',
} satisfies Config;
export const dagreGraph = {
  type: 'network-graph',
  data: {
    nodes: [{ name: 'PM' }, { name: 'Designer' }, { name: 'Dev' }, { name: 'QA' }],
    edges: [
      { source: 'PM', target: 'Designer', name: 'Req' },
      { source: 'Designer', target: 'Dev', name: 'Spec' },
      { source: 'Dev', target: 'QA', name: 'Test' },
    ],
  },
  layout: 'dagre',
  title: 'Team Collaboration Flow',
} satisfies Config;
export const summaryReport = `# Q4 Sales Report

[Total Revenue](metric_name) reached [¥5.2M](metric_value, origin=5200000), growth [18%](ratio_value, origin=0.18, assessment="positive"). [North America](dim_value) accounts for [40%](contribute_ratio, origin=0.40).`;
export const guideLine = {
  type: 'line',
  data: [
    { time: 1, value: 24 },
    { time: 2, value: 42 },
    { time: 3, value: 36 },
    { time: 4, value: 57 },
    { time: 5, value: 47 },
  ],
} satisfies Config;

// Reuse the same values to exercise annotations on time, category, and numeric axes.
const annotationValues = [24, 58, 31, 76, 29, 54, 36, 140];
export const timeValues = annotationValues.map((value, index) => ({ time: index + 1, value }));
export const categoryValues = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((category, index) => ({
  category,
  value: annotationValues[index],
}));
export const scatterValues = annotationValues.map((y, index) => ({ x: index + 1, y }));
export const shortCategoryValues = [...categoryValues.slice(0, 5), { category: 'F', value: 140 }];
export const groupedCategoryValues = [
  { category: 'A', value: 24, group: 'Actual' },
  { category: 'A', value: 24.4, group: 'Budget' },
  { category: 'B', value: 58, group: 'Actual' },
  { category: 'B', value: 44.8, group: 'Budget' },
  { category: 'C', value: 31, group: 'Actual' },
  { category: 'C', value: 28.6, group: 'Budget' },
  { category: 'D', value: 76, group: 'Actual' },
  { category: 'D', value: 55.6, group: 'Budget' },
  { category: 'E', value: 29, group: 'Actual' },
  { category: 'E', value: 27.4, group: 'Budget' },
  { category: 'F', value: 54, group: 'Actual' },
  { category: 'F', value: 42.4, group: 'Budget' },
  { category: 'G', value: 36, group: 'Actual' },
  { category: 'G', value: 31.6, group: 'Budget' },
  { category: 'H', value: 140, group: 'Actual' },
  { category: 'H', value: 94, group: 'Budget' },
];
