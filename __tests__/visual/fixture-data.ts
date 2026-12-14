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
