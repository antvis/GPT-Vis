import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import {
  annotationExample,
  annotationPreviewChart,
  annotationsData,
  annotationVariants,
  type AnalysisType,
  type AnnotationChart,
} from '../../site/app/examples/examplesData/annotations';
import {
  annotated,
  fixture,
  slug,
  type AnnotationType,
  type Config,
  type VisualCase,
} from './fixture';
import {
  bubbleValues,
  categoryValues,
  dagreGraph,
  guideLine,
  scatterValues,
  summaryReport,
  timeValues,
} from './fixture-data';

function guideFixture(type: AnalysisType, variant = 'default') {
  const example = annotationsData.examples.find((entry) => entry.type === type);
  assert.ok(example, `Missing VisualCI annotation example: ${type}`);
  const config = annotationVariants(example).find((entry) => entry.variant === variant);
  assert.ok(config, `Missing VisualCI annotation variant: ${type}/${variant}`);
  const chart = config.chart ?? annotationPreviewChart(example);
  return fixture(`${type}-${variant}`, annotationExample(example, chart, variant) as Config);
}

// Keep the established captions; the guide supplies the matching chart and configuration.
export const annotationFixtures = [
  guideFixture('bottomN'),
  guideFixture('centroid'),
  annotated('connector-dimension', guideLine, {
    type: 'connector',
    shape: 'dimension',
    data: [
      { time: 3, value: 36 },
      { time: 4, value: 57 },
    ],
    label: '+21',
  }),
  guideFixture('contribution'),
  guideFixture('crossing'),
  guideFixture('crossing', 'series'),
  guideFixture('event'),
  guideFixture('event', 'multiple'),
  guideFixture('first'),
  guideFixture('group'),
  guideFixture('group', 'stacked'),
  annotated(
    'highlight-summary',
    { type: 'summary', text: summaryReport },
    { type: 'highlight', data: { text: 'Total Revenue' }, style: { fill: '#f5d46b' } },
  ),
  guideFixture('last'),
  guideFixture('maxX'),
  guideFixture('maxY'),
  guideFixture('mean'),
  guideFixture('mean', 'x-axis'),
  guideFixture('median'),
  guideFixture('minX'),
  guideFixture('minY'),
  guideFixture('outlier'),
  annotated('path-line', guideLine, { type: 'path', data: { value: 48 }, label: 'Plan' }),
  guideFixture('peak'),
  guideFixture('peak', 'prominent'),
  annotated('point-drop-guides', guideLine, {
    type: 'point',
    data: { time: 3, value: 36 },
    dropTo: ['x', 'y'],
    pulse: false,
    label: 'Audit',
  }),
  annotated(
    'quadrant-bubbles',
    { type: 'scatter', data: bubbleValues },
    {
      type: 'quadrant',
      data: { x: 4.5, y: 55 },
      labels: {
        topRight: 'Scale up',
        topLeft: 'Investigate',
        bottomLeft: 'Monitor',
        bottomRight: 'Optimize',
      },
    },
  ),
  guideFixture('quadrant'),
  guideFixture('quantile'),
  guideFixture('rangeInside'),
  annotated('range-line', guideLine, { type: 'range', data: { time: [2, 4] }, label: 'Campaign' }),
  guideFixture('rangeOutside'),
  guideFixture('rangeX'),
  guideFixture('rangeY'),
  guideFixture('target'),
  guideFixture('target', 'path'),
  annotated('text-graph', dagreGraph, {
    type: 'text',
    data: { name: 'Designer' },
    label: 'Review node',
  }),
  guideFixture('thresholdHighlight', 'below'),
  guideFixture('thresholdHighlight'),
  guideFixture('thresholdX'),
  guideFixture('thresholdY'),
  guideFixture('topN'),
  guideFixture('valley'),
];

type AnnotationConfig = NonNullable<Config['annotations']>[number];
const cartesian = [
  { input: { type: 'line', data: timeValues }, x: 'time', y: 'value', values: [2, 4, 6] },
  { input: { type: 'area', data: timeValues }, x: 'time', y: 'value', values: [2, 4, 6] },
  {
    input: { type: 'column', data: categoryValues },
    x: 'category',
    y: 'value',
    values: ['B', 'D', 'F'],
  },
  {
    input: { type: 'bar', data: categoryValues },
    x: 'category',
    y: 'value',
    values: ['B', 'D', 'F'],
  },
  { input: { type: 'scatter', data: scatterValues }, x: 'x', y: 'y', values: [2, 4, 6] },
] as const;

const table = { type: 'table', data: categoryValues } satisfies Config;
const graphNodes = [{ name: 'PM' }, { name: 'Designer' }, { name: 'QA' }];
const graphEdge = { source: 'Designer', target: 'Dev' };
const tableRows = [{ category: 'A' }, { category: 'B' }, { category: 'D' }, { category: 'H' }];
const band = timeValues.map(({ time, value }, i) => [
  time,
  24 + i * 3,
  value > 90 ? 155 : 64 + i * 2,
]);
const lineStyle = { stroke: '#964862', lineWidth: 2, lineDash: [7, 3], labelFill: '#702946' };
const pointStyle = { stroke: '#702946', fill: '#cb6495', size: 7, lineWidth: 2, labelFontSize: 13 };
const rangeStyle = { ...lineStyle, fill: '#f4b37a', fillOpacity: 0.28 };
const highlightStyle = { fill: '#ba4979', fillOpacity: 0.8, dimOpacity: 0.28 };

function drawingCases(add: (spec: VisualCase) => void) {
  for (const {
    input,
    x,
    y,
    values: [first, middle, last],
  } of cartesian) {
    const a = { [x]: first };
    const b = { [x]: middle };
    const c = { [x]: last };
    const draw = (annotation: AnnotationConfig) =>
      add(annotated(`${slug(annotation.type)}-${input.type}-baseline`, input, annotation));
    draw({ type: 'path', data: [a, b, c], label: 'Reference path' });
    draw({ type: 'range', data: { [x]: [first, last], [y]: [35, 90] }, label: 'Review area' });
    draw({ type: 'connector', data: [a, b], label: 'Change' });
    draw({ type: 'point', data: b, label: 'Check' });
    draw({ type: 'text', data: b, label: 'Reviewed' });
    draw({ type: 'highlight', data: [a, c], label: 'Selected' });
  }

  const drawing = [
    annotated('path-x-reference', guideLine, {
      type: 'path',
      data: { time: 3 },
      style: lineStyle,
      label: 'Release',
    }),
    annotated('path-graph-anchors', dagreGraph, {
      type: 'path',
      data: graphNodes,
      label: 'Sequence',
      style: lineStyle,
    }),
    annotated('range-y-only', guideLine, {
      type: 'range',
      data: { value: [32, 48] },
      style: rangeStyle,
      label: '',
    }),
    annotated(
      'range-dynamic-band',
      { type: 'line', data: timeValues },
      { type: 'range', range: band, style: rangeStyle, label: 'Expected band' },
    ),
    annotated('connector-graph-curve', dagreGraph, {
      type: 'connector',
      data: [graphNodes[0], graphNodes[2]],
      shape: 'curve',
      label: 'Review',
      style: lineStyle,
    }),
    annotated('connector-horizontal-dimension', guideLine, {
      type: 'connector',
      data: [{ time: 1 }, { time: 4 }],
      shape: 'dimension',
      orientation: 'horizontal',
      label: '3 months',
    }),
    annotated('connector-vertical-bracket', guideLine, {
      type: 'connector',
      data: [{ time: 2 }, { time: 4 }],
      shape: 'bracket',
      orientation: 'vertical',
      label: 'Bracket',
    }),
    annotated('point-array-and-coordinate', guideLine, {
      type: 'point',
      data: [{ time: 2 }, { time: 3.5, value: 46 }],
      pulse: true,
      dropTo: ['x'],
      style: pointStyle,
      label: 'Check',
    }),
    annotated('point-graph-edge', dagreGraph, {
      type: 'point',
      data: graphEdge,
      pulse: false,
      style: pointStyle,
    }),
    annotated('text-free-coordinate', guideLine, {
      type: 'text',
      data: { time: 3.5, value: 51 },
      label: 'Estimate',
      style: { labelFill: '#702946', labelFontSize: 16 },
    }),
    annotated(
      'highlight-pie-slice',
      { type: 'pie', data: categoryValues, innerRadius: 0.5 },
      { type: 'highlight', data: { category: 'D' }, style: highlightStyle },
    ),
    annotated('highlight-graph-node-and-edge', dagreGraph, {
      type: 'highlight',
      data: [graphNodes[1], graphEdge],
      style: highlightStyle,
    }),
    annotated('highlight-table-targets', table, {
      type: 'highlight',
      data: [
        { row: { category: 'A' } },
        { column: 'value' },
        { row: { category: 'D' }, column: 'category' },
      ],
      label: 'Review',
      style: highlightStyle,
    }),
    annotated(
      'highlight-summary-multiple',
      { type: 'summary', text: summaryReport },
      {
        type: 'highlight',
        data: [{ text: 'Total Revenue' }, { text: 'North America' }],
        style: highlightStyle,
      },
    ),
  ];
  drawing.forEach(add);
}

function analysisCases(add: (spec: VisualCase) => void) {
  for (const example of annotationsData.examples) {
    const build = (chart: AnnotationChart, variant: string) =>
      fixture(
        `${slug(example.type)}-${chart}-${variant}`,
        annotationExample(example, chart, variant) as Config,
      );
    for (const chart of example.charts) add(build(chart, 'default'));
    for (const { chart, variant } of annotationVariants(example)) {
      if (variant === 'default') continue;
      if (example.type === 'outlier' && variant === 'factor') continue; // The public sample has no observation beyond the wider fence.
      add(build(chart ?? annotationPreviewChart(example), variant));
    }
  }

  const line = { type: 'line', data: timeValues } satisfies Config;
  const scatter = { type: 'scatter', data: scatterValues } satisfies Config;
  const bars = { type: 'bar', data: categoryValues } satisfies Config;
  const inputs = [
    annotated('mean-selected-styled', line, {
      type: 'mean',
      data: [{ time: 2 }, { time: 4 }],
      label: 'Selected mean',
      style: lineStyle,
    }),
    annotated('median-selected-hidden-label', scatter, {
      type: 'median',
      data: [{ x: 2 }, { x: 4 }, { x: 7 }],
      axis: 'x',
      label: '',
      style: lineStyle,
    }),
    annotated('quantile-selected-upper-x', scatter, {
      type: 'quantile',
      data: [{ x: 2 }, { x: 4 }, { x: 7 }],
      p: 1,
      axis: 'x',
      style: lineStyle,
    }),
    annotated(
      'outlier-wider-fence',
      { type: 'scatter', data: [...scatterValues, { x: 9, y: 240 }] },
      {
        type: 'outlier',
        factor: 3,
        data: [{ x: 2 }, { x: 3 }, { x: 4 }, { x: 5 }, { x: 6 }, { x: 7 }, { x: 9 }],
        style: highlightStyle,
      },
    ),
    annotated(
      'group-multiple',
      {
        type: 'line',
        data: timeValues.flatMap(({ time, value }) => [
          { time, value, group: 'Actual' },
          { time, value: value * 0.75, group: 'Budget' },
          { time, value: value * 0.45, group: 'Forecast' },
        ]),
      },
      {
        type: 'group',
        data: [{ group: 'Actual' }, { group: 'Budget' }],
        label: 'Actual and budget',
        style: highlightStyle,
      },
    ),
    annotated('threshold-y-category-span', bars, {
      type: 'thresholdY',
      threshold: 55,
      span: ['B', 'F'],
      style: lineStyle,
    }),
    annotated('threshold-y-numeric-span', line, {
      type: 'thresholdY',
      threshold: 55,
      span: [2, 6],
      label: 'Window',
    }),
    annotated('target-x-axis', scatter, {
      type: 'target',
      target: 4.5,
      axis: 'x',
      label: 'Minimum reach',
      style: lineStyle,
    }),
    annotated('event-y-axis', line, {
      type: 'event',
      data: { value: 48 },
      axis: 'y',
      label: 'Readout',
      style: lineStyle,
    }),
    annotated('event-observed-position', line, {
      type: 'event',
      data: { time: 2, value: 58 },
      axis: 'x',
      label: '',
    }),
    annotated('range-x-styled', line, {
      type: 'rangeX',
      range: [2, 5],
      label: 'Campaign',
      style: rangeStyle,
    }),
    annotated('range-y-styled', bars, {
      type: 'rangeY',
      range: [30, 60],
      label: 'Target range',
      style: rangeStyle,
    }),
    annotated('quadrant-single-region', scatter, {
      type: 'quadrant',
      data: { x: 4.5, y: 55 },
      highlight: 'bottomRight',
      labels: { bottomRight: 'Improve' },
      style: rangeStyle,
    }),
    annotated('quadrant-hidden-labels', scatter, {
      type: 'quadrant',
      data: { x: 4.5, y: 55 },
      highlight: 'topLeft',
      label: '',
    }),
    annotated('centroid-selected-pulse', scatter, {
      type: 'centroid',
      data: [{ x: 3 }, { x: 4 }, { x: 6 }],
      pulse: true,
      style: pointStyle,
    }),
    annotated(
      'crossing-selected-static',
      { type: 'line', data: timeValues.map((row) => ({ ...row, group: 'Actual' })) },
      {
        type: 'crossing',
        threshold: 55,
        data: { group: 'Actual' },
        pulse: false,
        style: pointStyle,
      },
    ),
  ];
  for (const type of ['rangeInside', 'rangeOutside'] as const) {
    inputs.push(
      annotated(`${slug(type)}-dynamic-band`, line, { type, range: band, style: highlightStyle }),
    );
    inputs.push(
      annotated(`${slug(type)}-selected`, bars, {
        type,
        range: [30, 60],
        data: tableRows,
        label: 'Scoped results',
      }),
    );
  }
  for (const annotation of [
    { type: 'topN', n: 1 },
    { type: 'bottomN', n: 1 },
    { type: 'thresholdHighlight', threshold: 58, direction: 'below', inclusive: true },
    { type: 'rangeInside', range: [30, 60] },
    { type: 'rangeOutside', range: [30, 60] },
    { type: 'outlier', factor: 0.75 },
    { type: 'contribution' },
  ] as const) {
    inputs.push(
      annotated(`${slug(annotation.type)}-table-selected-rows`, table, {
        ...annotation,
        data: { field: 'value', row: tableRows },
        label: 'Selected result',
      }),
    );
    if (
      annotation.type === 'topN' ||
      annotation.type === 'bottomN' ||
      annotation.type === 'thresholdHighlight'
    )
      inputs.push(
        annotated(`${slug(annotation.type)}-bar-selected-rows`, bars, {
          ...annotation,
          data: tableRows,
        }),
      );
  }
  inputs.forEach(add);
}

export function annotationCases() {
  const groups = new Map<AnnotationType, VisualCase[]>();
  const add = (spec: VisualCase) => {
    const annotations = typeof spec.input === 'string' ? undefined : spec.input.annotations;
    assert.ok(annotations?.length, `${spec.id} needs an annotation`);
    const [{ type }] = annotations;
    assert.ok(
      annotations.every((annotation) => annotation.type === type),
      `${spec.id} mixes annotation types`,
    );
    const cases = groups.get(type) ?? [];
    if (
      !cases.some((item) => isDeepStrictEqual(item.input, spec.input) && item.theme === spec.theme)
    )
      cases.push(spec);
    groups.set(type, cases);
  };
  annotationFixtures.forEach(add);
  drawingCases(add);
  analysisCases(add);
  return groups;
}
