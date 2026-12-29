import assert from 'node:assert/strict';
import { networkGraphData } from '../../site/app/examples/examplesData/network-graph';
import { summaryData } from '../../site/app/examples/examplesData/summary';
import type { Config } from './fixture';

const dagreExample = networkGraphData.examples.find(({ json }) => json.layout === 'dagre');
assert.ok(dagreExample, 'Missing VisualCI network graph with dagre layout');
export const dagreGraph = { ...dagreExample.json, type: 'network-graph' } satisfies Config;
export const summaryReport = summaryData.galleryDsl;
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
export const bubbleValues = scatterValues.map((row) => ({ ...row, size: row.x * 10 }));
export const tableValues = [...categoryValues.slice(0, 5), { category: 'F', value: 140 }];
const heatmapRows = ['North', 'South', 'East', 'West'];
export const heatmapValues = [
  [22, 24, 25, 23],
  [30, 21, null, 24],
  [18, 56, 26, 23],
  [3, 17, 0, 26],
].flatMap((values, i) =>
  values.map((value, j) => ({ row: heatmapRows[i], column: `W${j + 1}`, value })),
);
export const crossingValues = [25, 45, 75, 65, 35, 20].map((value, index) => ({
  time: index + 1,
  value,
}));
export const unorderedScatterValues = [3, 0, 7, 1, 2, 4, 5, 6].map((index) => scatterValues[index]);
export const datedCategoryValues = categoryValues.map((row, index) => ({
  ...row,
  category: `2026-01-${String(index + 1).padStart(2, '0')}`,
}));

function withBudget<T extends { value: number }>(rows: T[]) {
  return rows.flatMap((row) => [
    { ...row, group: 'Actual' },
    { ...row, value: Number((row.value * 0.6 + 10).toFixed(1)), group: 'Budget' },
  ]);
}

export const groupedCategoryValues = withBudget(categoryValues);
export const groupedTimeValues = withBudget(timeValues);
export const timeBand = timeValues.map(({ time, value }, index) => [
  time,
  24 + index * 3,
  value > 90 ? 155 : 64 + index * 2,
]);
export const lineStyle = {
  stroke: '#964862',
  lineWidth: 2,
  lineDash: [7, 3],
  labelFill: '#702946',
};
export const pointStyle = {
  stroke: '#702946',
  fill: '#cb6495',
  size: 7,
  lineWidth: 2,
  labelFontSize: 13,
};
export const rangeStyle = { ...lineStyle, fill: '#f4b37a', fillOpacity: 0.28 };
export const highlightStyle = { fill: '#ba4979', fillOpacity: 0.8, dimOpacity: 0.28 };
