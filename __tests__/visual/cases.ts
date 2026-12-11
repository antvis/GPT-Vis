import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import type * as GalleryFixtures from '../../site/app/examples/examplesData';
import type * as AnnotationFixtures from '../../site/app/examples/examplesData/annotations';
import type * as FlowFixtures from '../../site/app/examples/examplesData/flow-diagram';
import type * as TreeFixtures from '../../site/app/examples/examplesData/indented-tree';
import type * as GraphFixtures from '../../site/app/examples/examplesData/network-graph';
import type { ChartType } from '../../src/types/theme';

// The site is a separate package without "type": "module"; tsx loads its fixtures as CommonJS.
const require = createRequire(import.meta.url);
const { groupedExamplesData } =
  require('../../site/app/examples/examplesData/index.tsx') as typeof GalleryFixtures;
const { annotationExample, annotationPreviewChart, annotationVariants, annotationsData } =
  require('../../site/app/examples/examplesData/annotations.ts') as typeof AnnotationFixtures;
const { flowDiagramData } =
  require('../../site/app/examples/examplesData/flow-diagram.ts') as typeof FlowFixtures;
const { indentedTreeData } =
  require('../../site/app/examples/examplesData/indented-tree.ts') as typeof TreeFixtures;
const { networkGraphData } =
  require('../../site/app/examples/examplesData/network-graph.ts') as typeof GraphFixtures;

type Config = Record<string, unknown> & { type: ChartType };
export type VisualCase = {
  id: string;
  chart: ChartType;
  input: Config | string;
  theme?: 'dark' | 'academy';
  narrow?: boolean;
  wrapper?: boolean;
};

const charts = groupedExamplesData.flatMap(({ charts }) => charts);
const gallery = (type: ChartType) => {
  const chart = charts.find(({ galleryJson }) => galleryJson.type === type);
  assert.ok(chart, `Missing chart gallery: ${type}`);
  return chart;
};

function chart(
  type: ChartType,
  variant: string,
  title?: string,
  options: Pick<VisualCase, 'theme' | 'narrow' | 'wrapper'> = {},
): VisualCase {
  const source = gallery(type);
  const example = title ? source.examples.find((item) => item.title === title) : source.examples[0];
  assert.ok(example, `Missing site example: ${type} / ${title}`);
  return {
    id: `${type}-${variant}`,
    chart: type,
    input: type === 'summary' ? source.galleryDsl : { ...example.json, type },
    ...options,
  };
}

function analysis(type: AnnotationFixtures.AnalysisType, variant = 'default'): VisualCase {
  const example = annotationsData.examples.find((item) => item.type === type);
  assert.ok(example, `Missing site annotation fixture: ${type}`);
  const parameter = annotationVariants(example).find((item) => item.variant === variant);
  assert.ok(parameter, `Missing site annotation variant: ${type} / ${variant}`);
  const chart = parameter.chart ?? annotationPreviewChart(example);
  assert.ok(
    example.charts.some((type) => type === chart),
    `Unsupported site fixture: ${type} / ${chart}`,
  );
  return {
    id: `${type}-${variant}`,
    chart,
    input: { ...annotationExample(example, chart, variant), type: chart },
  };
}

function native(id: string, input: Config, annotation: Record<string, unknown>): VisualCase {
  return {
    id,
    chart: input.type,
    input: { ...input, annotations: [annotation] },
  };
}

const trend = {
  type: 'line',
  data: [24, 42, 36, 57, 47].map((value, i) => ({ time: i + 1, value })),
} satisfies Config;
const graph = chart('network-graph', 'dagre', 'Dagre layout');
const graphJson = networkGraphData.examples.find(({ title }) => title === 'Dagre layout')!.json;
const flow = chart('flow-diagram', 'sequence', 'Sequential process');
const tree = chart('indented-tree', 'hierarchy', 'Indented hierarchy');
const flowJson = flowDiagramData.examples.find(({ title }) => title === 'Sequential process')!.json;
const treeJson = indentedTreeData.examples[0].json;
// Keep the site data shapes, but use smaller trees/flows that can be read in a tile.
flow.input = {
  ...flowJson,
  type: 'flow-diagram',
  data: { nodes: flowJson.data.nodes.slice(0, 3), edges: flowJson.data.edges.slice(0, 2) },
};
tree.input = {
  ...treeJson,
  type: 'indented-tree',
  data: {
    ...treeJson.data,
    children: treeJson.data.children.map((branch) => ({
      ...branch,
      children: branch.children.slice(0, 2).map(({ name }) => ({ name })),
    })),
  },
};
const bubble = analysis('quadrant', 'labels');
bubble.id = 'quadrant-bubbles';
assert.ok(typeof bubble.input !== 'string' && Array.isArray(bubble.input.data));
bubble.input.data = bubble.input.data.map((row, index) => ({ ...row, size: 10 * (index + 1) }));

// Each page has six fixed slots. Append to an empty slot or add a page; don't reorder old slots.
export const sheets = new Map<string, (VisualCase | null)[]>([
  [
    'charts-trends-01',
    [
      chart('line', 'trend'),
      chart('line', 'legend-dark', 'Compare multiple series', { theme: 'dark' }),
      chart('area', 'stacked', 'Stacked areas'),
      chart('dual-axes', 'combo'),
      chart('waterfall', 'signed-labels', 'Positive and negative changes with a total'),
    ],
  ],
  [
    'charts-comparisons-01',
    [
      chart('column', 'grouped', 'Grouped columns'),
      chart('column', 'stacked', 'Stacked columns'),
      chart('bar', 'signed-labels', 'Regional Sales Change'),
      chart('pie', 'donut', 'Donut chart'),
      chart('radar', 'profiles', 'Compare multiple profiles', { theme: 'academy' }),
      chart('funnel', 'stages'),
    ],
  ],
  [
    'charts-comparisons-02',
    [
      chart('treemap', 'hierarchy'),
      chart('liquid', 'circle'),
      chart('venn', 'intersections'),
      chart('column', 'narrow', 'Automatic layout for long category labels', { narrow: true }),
    ],
  ],
  [
    'charts-distributions-01',
    [
      chart('histogram', 'bins'),
      chart('boxplot', 'grouped', 'Distributions grouped by two dimensions'),
      chart('violin', 'density'),
      chart('scatter', 'groups', 'Compare groups of points'),
      bubble,
    ],
  ],
  [
    'charts-relationships-01',
    [
      graph,
      flow,
      chart('sankey', 'justified'),
      chart('organization-chart', 'hierarchy'),
      tree,
      chart('mindmap', 'branches', 'Left-to-right branches'),
    ],
  ],
  ['charts-relationships-02', [chart('fishbone-diagram', 'causes')]],
  [
    'charts-text-01',
    [
      chart('table', 'numeric'),
      chart('summary', 'narrative'),
      chart('word-cloud', 'weights'),
      chart('line', 'wrapper-code', 'Single-series trend', { wrapper: true }),
    ],
  ],
  [
    'annotations-drawing-01',
    [
      native('path-line', trend, { type: 'path', data: { value: 48 }, label: 'Plan' }),
      native('range-line', trend, { type: 'range', data: { time: [2, 4] }, label: 'Campaign' }),
      native('connector-dimension', trend, {
        type: 'connector',
        shape: 'dimension',
        data: [trend.data[2], trend.data[3]],
        label: '+21',
      }),
      native('point-drop-guides', trend, {
        type: 'point',
        data: trend.data[2],
        dropTo: ['x', 'y'],
        pulse: false,
        label: 'Audit',
      }),
      native(
        'text-graph',
        { ...graphJson, type: 'network-graph' },
        {
          type: 'text',
          data: { name: graphJson.data.nodes[1].name },
          label: 'Review node',
        },
      ),
      native(
        'highlight-summary',
        { type: 'summary', text: gallery('summary').galleryDsl },
        {
          type: 'highlight',
          data: { text: 'Total Revenue' },
          style: { fill: '#f5d46b' },
        },
      ),
    ],
  ],
  [
    'annotations-observations-01',
    (['maxX', 'minX', 'maxY', 'minY', 'first', 'last'] as const).map((type) => analysis(type)),
  ],
  [
    'annotations-observations-02',
    [analysis('peak'), analysis('valley'), analysis('peak', 'prominent')],
  ],
  [
    'annotations-ranking-01',
    [
      analysis('topN'),
      analysis('bottomN'),
      analysis('group'),
      analysis('contribution'),
      analysis('group', 'stacked'),
    ],
  ],
  [
    'annotations-statistics-01',
    [
      analysis('mean'),
      analysis('median'),
      analysis('quantile'),
      analysis('outlier'),
      analysis('centroid'),
      analysis('mean', 'x-axis'),
    ],
  ],
  [
    'annotations-thresholds-01',
    [
      analysis('thresholdX'),
      analysis('thresholdY'),
      analysis('target'),
      analysis('thresholdHighlight'),
      analysis('thresholdHighlight', 'below'),
      analysis('target', 'path'),
    ],
  ],
  [
    'annotations-regions-01',
    [
      analysis('rangeX'),
      analysis('rangeY'),
      analysis('rangeInside'),
      analysis('rangeOutside'),
      analysis('quadrant'),
    ],
  ],
  [
    'annotations-events-01',
    [
      analysis('event'),
      analysis('crossing'),
      analysis('event', 'multiple'),
      analysis('crossing', 'series'),
    ],
  ],
]);
