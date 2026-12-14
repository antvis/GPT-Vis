import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { groupedExamplesData } from '../../site/app/examples/examplesData';
import type { ChartType, GPTVisConfig, ThemeSpec } from '../../src';
import { THEME_PRESETS } from '../../src/theme/presets';
import { fixture, slug, type Config, type VisualCase } from './fixture';
import { bubbleValues, dagreGraph, summaryReport } from './fixture-data';

const gallery = groupedExamplesData.flatMap(({ charts }) => charts);

const customTheme: ThemeSpec = {
  id: 'visual-custom',
  label: 'Visual custom',
  baseTheme: 'academy',
  tokens: {
    colorBackground: '#eef7f4',
    colorText: '#173148',
    category10: ['#177968', '#bc446f', '#5168b2'],
    radius: 4,
  },
  charts: {
    line: { style: { mark: { line: { lineWidth: 4 } } } },
    table: { style: { table: { header: { backgroundColor: '#c6e6dc' } } } },
  },
};

type ChartVariants = {
  [C in ChartType]?: Record<string, Partial<Extract<GPTVisConfig, { type?: C }>>>;
};

// Public examples cover the usual variants; add configuration branches they don't exercise.
const variants: ChartVariants = {
  area: {
    'local-style': { style: { mark: { area: { fillOpacity: 0.25 }, line: { lineWidth: 3 } } } },
  },
  bar: { 'labels-hidden': { label: false } },
  boxplot: { 'zero-baseline': { style: { startAtZero: true } } },
  column: { 'compact-labels': { label: { format: '.2s' }, style: { axis: { grid: false } } } },
  'dual-axes': { 'zero-baseline': { style: { startAtZero: true } } },
  'fishbone-diagram': { 'rough-texture': { style: { texture: 'rough' } } },
  funnel: { 'labels-hidden': { label: false }, 'label-format': { label: { format: ',.0f' } } },
  histogram: { 'automatic-bins': { binNumber: undefined } },
  'indented-tree': { 'right-to-left': { direction: 'RL' }, 'both-sides': { direction: 'H' } },
  line: {
    'local-style-overrides': {
      theme: customTheme,
      subtitle: 'Local palette and line style take precedence',
      style: { palette: ['#ad3560'], mark: { line: { lineWidth: 2, lineDash: [6, 4] } } },
    },
  },
  liquid: {
    'triangle-format': { shape: 'triangle', label: { format: '.1%' }, percent: 0.726 },
    'labels-hidden': { label: false, percent: 0 },
  },
  mindmap: { 'right-to-left': { direction: 'RL' } },
  'network-graph': {
    circular: { layout: 'circular' },
    grid: { layout: 'grid' },
    radial: { layout: 'radial' },
    concentric: { layout: 'concentric' },
    'styled-elements': {
      layout: 'dagre',
      style: { node: { type: 'diamond' }, edge: { type: 'cubic' } },
    },
  },
  pie: { 'labels-hidden': { label: false } },
  sankey: { 'right-aligned': { nodeAlign: 'right' } },
  scatter: {
    bubbles: {
      data: bubbleValues,
      style: { mark: { point: { size: 14 } } },
    },
  },
  violin: { 'zero-baseline': { style: { startAtZero: true } } },
  waterfall: {
    'custom-palette': { style: { palette: ['#027f6b', '#a84370', '#4160aa'] } },
    'labels-hidden': { label: false },
  },
  'word-cloud': {
    'compact-words': { style: { mark: { wordCloud: { fontSize: [12, 28], padding: 4 } } } },
  },
};

function galleryConfig(json: Record<string, unknown>): Config {
  // Website summary examples use an editor field; the public Summary config uses `text`.
  if (json.type === 'summary') {
    const { content, ...config } = json;
    assert.equal(typeof content, 'string');
    return { ...config, type: 'summary', text: content };
  }
  // The site module widens its plain JSON `type` literals.
  return json as Config;
}

function publicExample(chart: ChartType, title?: string): Config {
  const entry = gallery.find(({ galleryJson }) => galleryJson.type === chart);
  assert.ok(entry, `Missing VisualCI gallery chart: ${chart}`);
  if (title === undefined) return galleryConfig(entry.galleryJson);
  const example = entry.examples.find((example) => example.title === title);
  assert.ok(example, `Missing VisualCI gallery example: ${chart}/${title}`);
  return galleryConfig(example.json);
}

const annualTrend = publicExample('line');
const sharedCrosshair = publicExample('line', 'Shared crosshair and dense axes');

// Keep established tile captions and capture options without copying gallery datasets.
export const chartFixtures = [
  fixture('area-stacked', publicExample('area', 'Stacked areas')),
  fixture('bar-signed-labels', publicExample('bar', 'Regional Sales Change')),
  fixture('boxplot-grouped', publicExample('boxplot', 'Distributions grouped by two dimensions')),
  fixture('column-grouped', publicExample('column', 'Grouped columns')),
  fixture('column-narrow', publicExample('column', 'Automatic layout for long category labels'), {
    narrow: true,
  }),
  fixture('column-stacked', publicExample('column', 'Stacked columns')),
  fixture('dual-axes-combo', publicExample('dual-axes')),
  fixture(
    'fishbone-diagram-causes',
    publicExample('fishbone-diagram', 'Cause-and-effect analysis'),
  ),
  fixture('flow-diagram-sequence', {
    type: 'flow-diagram',
    title: 'Order Delivery Flow',
    data: {
      nodes: [
        { name: 'Customer Places Order' },
        { name: 'System Generates Order' },
        { name: 'Warehouse Picks Goods' },
      ],
      edges: [
        { source: 'Customer Places Order', target: 'System Generates Order' },
        { source: 'System Generates Order', target: 'Warehouse Picks Goods' },
      ],
    },
  }),
  fixture('funnel-stages', publicExample('funnel', 'Conversion through stages')),
  fixture('histogram-bins', publicExample('histogram')),
  fixture('indented-tree-hierarchy', {
    type: 'indented-tree',
    data: {
      name: 'Modeling Methods',
      children: [
        {
          name: 'Classification',
          children: [{ name: 'Logistic regression' }, { name: 'Linear discriminant analysis' }],
        },
        { name: 'Consensus', children: [{ name: 'Models diversity' }, { name: 'Methods' }] },
        {
          name: 'Regression',
          children: [{ name: 'Multiple linear regression' }, { name: 'Partial least squares' }],
        },
      ],
    },
    title: 'Modeling Methods',
  }),
  fixture('line-legend-dark', publicExample('line', 'Compare multiple series'), { theme: 'dark' }),
  fixture('line-trend', annualTrend),
  fixture('line-wrapper-code', annualTrend, { wrapper: true }),
  fixture('liquid-circle', publicExample('liquid')),
  fixture('mindmap-branches', publicExample('mindmap', 'Left-to-right branches')),
  fixture('network-graph-dagre', dagreGraph),
  fixture(
    'organization-chart-hierarchy',
    publicExample('organization-chart', 'Hierarchical organization'),
  ),
  fixture('pie-donut', publicExample('pie', 'Donut chart')),
  fixture('radar-profiles', publicExample('radar', 'Compare multiple profiles'), {
    theme: 'academy',
  }),
  fixture('sankey-justified', publicExample('sankey', 'Justified node alignment')),
  fixture('scatter-groups', publicExample('scatter', 'Compare groups of points')),
  fixture('summary-narrative', summaryReport),
  fixture('table-numeric', publicExample('table')),
  fixture('treemap-hierarchy', publicExample('treemap')),
  fixture('venn-intersections', publicExample('venn', 'Three-set intersections')),
  fixture('violin-density', publicExample('violin', 'Density distribution by category')),
  fixture(
    'waterfall-signed-labels',
    publicExample('waterfall', 'Positive and negative changes with a total'),
  ),
  fixture('word-cloud-weights', publicExample('word-cloud')),
];

export function chartCases(): Map<ChartType, VisualCase[]> {
  const groups = new Map<ChartType, VisualCase[]>();
  for (const entry of gallery) {
    const base = galleryConfig(entry.galleryJson);
    const chart = base.type;
    assert.ok(!groups.has(chart), `Duplicate chart example group: ${chart}`);
    const cases = chartFixtures.filter((spec) => spec.chart === chart);
    for (const { title, json } of entry.examples) {
      const input = galleryConfig(json);
      assert.equal(input.type, chart, title);
      if (
        cases.some(
          (spec) =>
            !spec.theme && !spec.narrow && !spec.wrapper && isDeepStrictEqual(spec.input, input),
        )
      )
        continue;
      cases.push(fixture(`${chart}-example-${slug(title)}`, input));
    }
    for (const [variant, config] of Object.entries(variants[chart] ?? {}))
      cases.push(fixture(`${chart}-${variant}`, { ...base, ...config } as Config));
    if (!cases.some(({ theme }) => theme === 'dark'))
      cases.push(fixture(`${chart}-theme-dark`, base, { theme: 'dark' }));
    cases.push(fixture(`${chart}-theme-custom`, { ...base, theme: customTheme }));
    if (chart === 'line') {
      cases.push(
        fixture('line-shared-tooltip', sharedCrosshair, {
          tooltipAt: { x: 266, y: 156 },
        }),
      );
      for (const { id } of THEME_PRESETS) {
        if (id !== 'dark') cases.push(fixture(`line-theme-${id}`, base, { theme: id }));
      }
    }
    groups.set(chart, cases);
  }
  return groups;
}
