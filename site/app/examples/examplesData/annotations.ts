import type { Annotation } from '../../../../src';
import { requiredSdkAvailability, type SdkCapability } from '../sdk-availability';
import { bulletWithGaps } from './bullet-chart';

const cartesian = ['line', 'area', 'column', 'bar', 'scatter'] as const;
export type AnnotationChart = (typeof cartesian)[number] | 'bullet' | 'pie' | 'heatmap' | 'table';

export type AnalysisExample = {
  type: Annotation['type'];
  description: string;
  charts: readonly AnnotationChart[];
  options: Record<string, unknown>;
  sdkCapability?: SdkCapability;
  defaultSdkCapability?: SdkCapability;
  sdkCapabilityByChart?: Partial<Record<AnnotationChart, SdkCapability>>;
};

/** One shared taxonomy for the homepage, gallery, and chart guides. */
export const annotationGroups = [
  {
    id: 'observations',
    tone: { accent: '#7556a8', rgb: '117, 86, 168', paper: '#f0eaf7', fold: '#ded1ee' },
    name: 'Extremes & observations',
    description: 'Find the highs, lows, and turning points in your data.',
    headline: ['Spot the high.', 'Catch the low.'],
    preview: 'maxY',
    chart: 'line',
    types: ['maxX', 'minX', 'maxY', 'minY', 'first', 'last', 'peak', 'valley'],
  },
  {
    id: 'ranking',
    tone: { accent: '#507d70', rgb: '80, 125, 112', paper: '#eaf1e9', fold: '#d1dfd2' },
    name: 'Ranking & contribution',
    description: 'Show who leads, what stands out, and how much it contributes.',
    headline: ['See what leads.', 'Know its share.'],
    preview: 'topN',
    chart: 'column',
    types: ['topN', 'bottomN', 'group', 'contribution', 'pareto', 'dumbbell', 'sideColumns'],
  },
  {
    id: 'statistics',
    tone: { accent: '#926b34', rgb: '146, 107, 52', paper: '#f5efdf', fold: '#e6d9bb' },
    name: 'Statistical references',
    description: 'Give every value context with averages, quantiles, and outliers.',
    headline: ['Beyond a number.', 'A frame of reference.'],
    preview: 'mean',
    chart: 'line',
    types: ['mean', 'median', 'quantile', 'outlier', 'centroid', 'trendLine'],
  },
  {
    id: 'thresholds',
    tone: { accent: '#a66550', rgb: '166, 101, 80', paper: '#f5e9e1', fold: '#e8cfc0' },
    name: 'Thresholds & targets',
    description: 'Put targets on the chart and bring the exceptions into focus.',
    headline: ['Set the target.', 'See the exceptions.'],
    preview: 'thresholdHighlight',
    chart: 'area',
    types: ['thresholdX', 'thresholdY', 'target', 'thresholdHighlight'],
  },
  {
    id: 'regions',
    tone: { accent: '#527f99', rgb: '82, 127, 153', paper: '#e8eff3', fold: '#cedde7' },
    name: 'Ranges & regions',
    description: 'Make meaningful intervals and decision regions visible.',
    headline: ['Draw the bounds.', 'Find your focus.'],
    preview: 'rangeInside',
    chart: 'column',
    types: ['rangeX', 'rangeY', 'rangeInside', 'rangeOutside', 'quadrant'],
  },
  {
    id: 'events',
    tone: { accent: '#99647f', rgb: '153, 100, 127', paper: '#f3e7ec', fold: '#e4cad7' },
    name: 'Events & crossings',
    description: 'Mark the moment something happens or a trend crosses a boundary.',
    headline: ['Mark the moment.', 'Follow the crossing.'],
    preview: 'crossing',
    chart: 'line',
    types: ['event', 'crossing'],
  },
] as const satisfies readonly {
  id: string;
  name: string;
  description: string;
  headline: readonly [string, string];
  tone: { accent: string; rgb: string; paper: string; fold: string };
  preview: Annotation['type'];
  chart: AnnotationChart;
  types: readonly Annotation['type'][];
}[];

export const annotationsData = {
  id: 'annotations',
  examples: [
    {
      type: 'maxX',
      description: 'Select every observation at the largest numeric X value.',
      charts: cartesian,
      options: {},
    },
    {
      type: 'minX',
      description: 'Select every observation at the smallest numeric X value.',
      charts: cartesian,
      options: {},
    },
    {
      type: 'maxY',
      description: 'Select every observation at the largest value.',
      charts: cartesian,
      options: {},
    },
    {
      type: 'minY',
      description: 'Select every observation at the smallest value.',
      charts: cartesian,
      options: {},
    },
    {
      type: 'first',
      description: 'Select the first observation in input order, without sorting by X.',
      charts: [...cartesian, 'heatmap'],
      options: {},
    },
    {
      type: 'last',
      defaultSdkCapability: 'lastObservation',
      description: 'Select the last observation in input order, without sorting by X.',
      charts: [...cartesian, 'heatmap'],
      options: {},
    },
    {
      type: 'peak',
      description:
        'Detect local peaks within each ordered series, using prominence and observation spacing.',
      charts: ['line', 'area'],
      options: { minProminence: 10, minDistance: 2 },
    },
    {
      type: 'valley',
      description:
        'Detect local valleys within each ordered series, using prominence and observation spacing.',
      charts: ['line', 'area'],
      options: { minProminence: 10, minDistance: 2 },
    },
    {
      type: 'topN',
      description: 'Rank candidates by value and label each selected item with its rank.',
      charts: [...cartesian, 'pie', 'heatmap', 'table'],
      options: { n: 2 },
    },
    {
      type: 'bottomN',
      description: 'Rank candidates from smallest to largest, preserving input order for ties.',
      charts: [...cartesian, 'pie', 'heatmap', 'table'],
      options: { n: 2 },
    },
    {
      type: 'thresholdHighlight',
      description: 'Draw a threshold reference and recolor the portion above or below it.',
      charts: [...cartesian, 'heatmap', 'table'],
      options: { threshold: 55 },
    },
    {
      type: 'rangeInside',
      description: 'Show a reference band and emphasize observations within the inclusive bounds.',
      charts: [...cartesian, 'heatmap', 'table'],
      options: { range: [30, 60] },
    },
    {
      type: 'rangeOutside',
      description: 'Show a reference band and emphasize observations strictly outside the bounds.',
      charts: [...cartesian, 'heatmap', 'table'],
      options: { range: [30, 60] },
    },
    {
      type: 'outlier',
      description: 'Detect value outliers with IQR fences; scatter detection uses Y only.',
      charts: [...cartesian, 'heatmap', 'table'],
      options: { factor: 1.5 },
    },
    {
      type: 'group',
      description:
        'Emphasize a complete named series; columns and bars use grouped or stacked data.',
      charts: cartesian,
      options: { data: { group: 'Actual' } },
    },
    {
      type: 'contribution',
      description: 'Sum selected values and divide by the total of all input values.',
      charts: [...cartesian, 'pie', 'heatmap', 'table'],
      options: {},
    },
    {
      type: 'pareto',
      sdkCapability: 'pareto',
      description: 'Show the cumulative share and the first rank that reaches a cutoff.',
      charts: ['column'],
      options: { threshold: 0.8, name: 'Cumulative share' },
    },
    {
      type: 'dumbbell',
      sdkCapability: 'dumbbell',
      description: 'Connect paired observations within each category.',
      charts: ['scatter'],
      options: {},
    },
    {
      type: 'sideColumns',
      sdkCapability: 'sideColumns',
      description: 'Align extra data fields with each category.',
      charts: ['bar', 'column', 'scatter', 'bullet'],
      options: { columns: [{ field: 'sample', title: 'Sample' }] },
    },
    {
      type: 'mean',
      description: 'Compute an arithmetic mean and draw a dashed axis reference.',
      charts: cartesian,
      options: {},
    },
    {
      type: 'median',
      description: 'Compute the median of finite values and draw a dashed axis reference.',
      charts: cartesian,
      options: {},
    },
    {
      type: 'quantile',
      description: 'Compute a quantile using R-7 interpolation; p is between 0 and 1.',
      charts: cartesian,
      options: { p: 0.9 },
    },
    {
      type: 'thresholdX',
      description: 'Draw a reference at a logical X value; bars transpose this axis on screen.',
      charts: cartesian,
      options: { threshold: 4 },
    },
    {
      type: 'thresholdY',
      description: 'Draw a reference at a logical Y value without recoloring observations.',
      charts: cartesian,
      options: { threshold: 55 },
    },
    {
      type: 'target',
      description: 'Draw a fixed target or an ordered path of complete baseline coordinates.',
      charts: cartesian,
      options: { target: 65 },
    },
    {
      type: 'event',
      sdkCapabilityByChart: { line: 'eventAnchors', area: 'eventAnchors' },
      description: 'Mark one or more event positions with an axis line and a label.',
      charts: ['line', 'area', 'column', 'bar'],
      options: {},
    },
    {
      type: 'rangeX',
      description: 'Shade an X interval and optionally highlight the marks within it.',
      charts: cartesian,
      options: { range: [2, 5] },
    },
    {
      type: 'rangeY',
      description: 'Shade a Y interval and optionally highlight the marks within it.',
      charts: cartesian,
      options: { range: [30, 60] },
    },
    {
      type: 'quadrant',
      description: 'Divide a numeric scatter plot into four named decision regions.',
      charts: ['scatter'],
      options: { data: { x: 4.5, y: 55 } },
    },
    {
      type: 'centroid',
      description:
        'Compute a scatter center; the cross marks a calculated position rather than an observed point.',
      charts: ['scatter'],
      options: {},
    },
    {
      type: 'trendLine',
      sdkCapability: 'trendLine',
      description: 'Fit one straight line to the numeric observations in each scatter panel.',
      charts: ['scatter'],
      options: { method: 'linear' },
    },
    {
      type: 'crossing',
      description:
        'Find upward and downward threshold crossings, or intersections of two unstacked series.',
      charts: ['line', 'area'],
      options: { threshold: 55 },
    },
  ] satisfies AnalysisExample[],
};

export type AnalysisType = (typeof annotationsData.examples)[number]['type'];

export const annotationHref = (type: AnalysisType) => `/examples/annotations/${type}`;

export function annotationGroup(type: AnalysisType) {
  return annotationGroups.find((group) => (group.types as readonly string[]).includes(type))!;
}

const previewCharts = {
  maxX: 'scatter',
  minX: 'area',
  maxY: 'column',
  minY: 'bar',
  first: 'line',
  last: 'column',
  peak: 'area',
  valley: 'line',
  topN: 'bar',
  bottomN: 'table',
  group: 'column',
  contribution: 'pie',
  pareto: 'column',
  dumbbell: 'scatter',
  sideColumns: 'bar',
  mean: 'column',
  median: 'bar',
  quantile: 'line',
  outlier: 'scatter',
  centroid: 'scatter',
  trendLine: 'scatter',
  thresholdX: 'scatter',
  thresholdY: 'bar',
  target: 'column',
  thresholdHighlight: 'area',
  rangeX: 'area',
  rangeY: 'scatter',
  rangeInside: 'column',
  rangeOutside: 'table',
  quadrant: 'scatter',
  event: 'column',
  crossing: 'line',
} satisfies Record<AnalysisType, AnnotationChart>;

export function annotationPreviewChart({ type }: { type: AnalysisType }): AnnotationChart {
  return previewCharts[type];
}

const values = [24, 58, 31, 76, 29, 54, 36, 140];
const tableValues = [24, 58, 31, 76, 29, 140];
const heatmapRows = ['North', 'South', 'East', 'West'];
const heatmapValues = [
  [22, 24, 25, 23],
  [30, 21, null, 24],
  [18, 56, 26, 23],
  [3, 17, 0, 26],
];
const heatmapCells = heatmapValues.flatMap((values, i) =>
  values.map((value, j) => ({ row: heatmapRows[i], column: `W${j + 1}`, value })),
);

export type AnnotationVariant = {
  variant: string;
  title: string;
  chart?: AnnotationChart;
  options?: Record<string, unknown>;
  sdkCapability?: SdkCapability;
};

const selectedObservations = [{ variant: 'selected', title: 'Analyze selected observations' }];
const dynamicBand = [
  [1, 20, 42],
  [2, 23, 46],
  [3, 26, 49],
  [5, 30, 56],
  [6, 34, 64],
  [7, 41, 73],
  [8, 49, 87],
];
const parameterVariants: Record<AnalysisType, AnnotationVariant[]> = {
  maxX: selectedObservations,
  minX: selectedObservations,
  maxY: selectedObservations,
  minY: selectedObservations,
  first: selectedObservations,
  last: [
    ...selectedObservations,
    {
      variant: 'per-series',
      title: 'Last valid observation per series',
      chart: 'line',
      sdkCapability: 'lastObservation',
    },
  ],
  peak: [
    {
      variant: 'prominent',
      title: 'Stricter prominence and spacing',
      options: { minProminence: 30, minDistance: 3 },
    },
  ],
  valley: [
    {
      variant: 'prominent',
      title: 'Stricter prominence and spacing',
      options: { minProminence: 30, minDistance: 3 },
    },
  ],
  topN: [{ variant: 'four', title: 'Select four ranked observations', options: { n: 4 } }],
  bottomN: [{ variant: 'four', title: 'Select four ranked observations', options: { n: 4 } }],
  thresholdHighlight: [
    { variant: 'below', title: 'Below threshold', options: { direction: 'below' } },
    {
      variant: 'inclusive',
      title: 'Include the threshold value',
      options: { threshold: 58, inclusive: true },
    },
  ],
  rangeInside: [
    { variant: 'narrow', title: 'Narrower value interval', options: { range: [40, 55] } },
    {
      variant: 'dynamic',
      title: 'Inside a changing band',
      chart: 'line',
      sdkCapability: 'bandRanges',
      options: { range: dynamicBand },
    },
  ],
  rangeOutside: [
    { variant: 'narrow', title: 'Narrower value interval', options: { range: [40, 55] } },
    {
      variant: 'dynamic',
      title: 'Outside a changing band',
      chart: 'line',
      sdkCapability: 'bandRanges',
      options: { range: dynamicBand },
    },
  ],
  outlier: [{ variant: 'factor', title: 'Wider IQR fences', options: { factor: 3 } }],
  group: [{ variant: 'stacked', title: 'Highlight a stacked series' }],
  contribution: [{ variant: 'single', title: 'Contribution of one observation' }],
  pareto: [],
  dumbbell: [],
  sideColumns: [],
  mean: [
    {
      variant: 'x-axis',
      title: 'Reference on the numeric X axis',
      chart: 'scatter',
      options: { axis: 'x' },
    },
  ],
  median: [
    {
      variant: 'x-axis',
      title: 'Reference on the numeric X axis',
      chart: 'scatter',
      options: { axis: 'x' },
    },
  ],
  quantile: [{ variant: 'lower', title: 'Lower quartile', options: { p: 0.25 } }],
  thresholdX: [{ variant: 'position', title: 'Move the X reference' }],
  thresholdY: [
    { variant: 'higher', title: 'Higher Y threshold', options: { threshold: 90 } },
    {
      variant: 'numeric-span',
      title: 'Threshold over part of the time axis',
      chart: 'line',
      sdkCapability: 'thresholdYSpan',
      options: { span: [2, 6] },
    },
    {
      variant: 'category-span',
      title: 'Threshold across selected categories',
      chart: 'bar',
      sdkCapability: 'thresholdYSpan',
      options: { span: ['B', 'F'] },
    },
  ],
  target: [{ variant: 'path', title: 'Changing target baseline' }],
  event: [
    { variant: 'multiple', title: 'Multiple event positions' },
    { variant: 'intersections', title: 'Event time only: line and series readouts', chart: 'line' },
    {
      variant: 'coordinate',
      title: 'Full coordinate: mark only the supplied point',
      chart: 'line',
    },
    {
      variant: 'observation',
      title: 'Observation selector: mark only the matching point',
      chart: 'line',
    },
  ],
  rangeX: [
    {
      variant: 'highlight',
      title: 'Highlight the outline without changing the area fill',
      options: { highlight: true },
      sdkCapability: 'rangeHighlight',
    },
    {
      variant: 'line',
      title: 'Highlight the line and points without a background',
      chart: 'line',
      options: { highlight: true, style: { fill: '#00835d', fillOpacity: 0 } },
      sdkCapability: 'rangeHighlight',
    },
    {
      variant: 'categories',
      title: 'Highlight whole columns from B through E',
      chart: 'column',
      options: { highlight: true },
      sdkCapability: 'rangeHighlight',
    },
    { variant: 'wide', title: 'Wider X interval' },
  ],
  rangeY: [
    {
      variant: 'highlight',
      title: 'Highlight points in the value range',
      options: { highlight: true },
      sdkCapability: 'rangeHighlight',
    },
    {
      variant: 'bars',
      title: 'Highlight only the part of each bar between 30 and 60',
      chart: 'bar',
      options: { highlight: true, style: { fill: '#d93451' } },
      sdkCapability: 'rangeHighlight',
    },
    { variant: 'wide', title: 'Wider Y interval', options: { range: [20, 90] } },
  ],
  quadrant: [
    {
      variant: 'labels',
      title: 'Named decision regions',
      options: {
        labels: {
          topRight: 'Scale up',
          topLeft: 'Investigate',
          bottomLeft: 'Monitor',
          bottomRight: 'Optimize',
        },
      },
    },
    {
      variant: 'single-region',
      title: 'Shade only the upper-right quadrant',
      sdkCapability: 'quadrantHighlight',
      options: { highlight: 'topRight', style: { fillOpacity: 0.18 } },
    },
  ],
  centroid: [{ variant: 'weighted', title: 'Weighted center' }],
  trendLine: [],
  crossing: [
    { variant: 'series', title: 'Two-series intersections' },
    { variant: 'up', title: 'Upward crossings only', options: { direction: 'up' } },
    { variant: 'down', title: 'Downward crossings only', options: { direction: 'down' } },
    {
      variant: 'label',
      title: 'Name an upward crossing',
      options: { direction: 'up', label: 'Target reached' },
    },
  ],
};

export function annotationVariants(example: AnalysisExample): AnnotationVariant[] {
  return [
    {
      variant: 'default',
      title: example.type === 'centroid' ? 'Arithmetic center' : 'Default configuration',
    },
    ...parameterVariants[example.type as AnalysisType],
  ];
}

export function annotationExampleSdkAvailability(
  example: AnalysisExample,
  chart: AnnotationChart,
  variant = 'default',
) {
  return requiredSdkAvailability(
    chart === 'heatmap' || chart === 'bullet' ? chart : undefined,
    example.sdkCapability,
    example.sdkCapabilityByChart?.[chart],
    variant === 'default'
      ? example.defaultSdkCapability
      : parameterVariants[example.type as AnalysisType].find((item) => item.variant === variant)
          ?.sdkCapability,
  );
}

/** Keep examples in the public data shapes; annotations use those same original fields. */
export function annotationExample(
  example: AnalysisExample,
  chart: AnnotationChart,
  variant = 'default',
): Record<string, unknown> {
  if (chart === 'bullet' && example.type === 'sideColumns') return bulletWithGaps;
  if (chart === 'heatmap') {
    const annotation: Record<string, unknown> = { type: example.type, ...example.options };
    if (['thresholdHighlight', 'rangeInside', 'rangeOutside', 'outlier'].includes(example.type))
      annotation.label = '';
    if (example.type === 'rangeOutside') annotation.range = [17, 30];
    if (example.type === 'contribution') annotation.data = { row: 'East' };
    Object.assign(
      annotation,
      parameterVariants[example.type as AnalysisType].find((item) => item.variant === variant)
        ?.options,
    );
    return {
      type: chart,
      data: heatmapCells,
      axisXTitle: 'Week',
      axisYTitle: 'Region',
      annotations: [annotation],
    };
  }
  const xField =
    chart === 'scatter' ? 'x' : chart === 'line' || chart === 'area' ? 'time' : 'category';
  const yField = chart === 'scatter' ? 'y' : 'value';
  const xValue = (index: number) =>
    xField === 'category' ? String.fromCharCode(65 + index) : index + 1;
  const sampleValues = chart === 'table' ? tableValues : values;
  let data: Record<string, unknown>[] = sampleValues.map((value, index) => ({
    [xField]: xValue(index),
    [yField]: value,
  }));
  const annotation: Record<string, unknown> = { type: example.type, ...example.options };
  const options: Record<string, unknown> = {};

  if (example.type === 'dumbbell') {
    data = [
      { y: 'App', x: 34, group: 'Before' },
      { y: 'App', x: 42, group: 'After' },
      { y: 'Web', x: 32, group: 'Before' },
      { y: 'Web', x: 28, group: 'After' },
      { y: 'Email', x: 18, group: 'Before' },
      { y: 'Email', x: 26, group: 'After' },
    ];
  }
  if (example.type === 'sideColumns') {
    data = [
      { category: 'App', value: 42, sample: 1240 },
      { category: 'Web', value: 28, sample: 860 },
      { category: 'Email', value: 26, sample: 620 },
    ].map(({ category, value, sample }) =>
      chart === 'scatter' ? { x: value, y: category, sample } : { category, value, sample },
    );
  }

  if (
    example.type === 'maxX' ||
    example.type === 'minX' ||
    example.type === 'first' ||
    example.type === 'last'
  ) {
    // Differentiate coordinate extrema from input order without sorting a trend series.
    if (chart === 'scatter')
      data = [data[3], data[0], data[7], ...data.slice(1, 3), ...data.slice(4, 7)];
    if (xField === 'category' && (example.type === 'maxX' || example.type === 'minX')) {
      data = data.map((row, index) => ({
        ...row,
        category: `2026-01-${String(index + 1).padStart(2, '0')}`,
      }));
    }
  }
  if (example.type === 'group') {
    data = data.flatMap((row) => [
      { ...row, group: 'Actual' },
      { ...row, [yField]: Number((Number(row[yField]) * 0.6 + 10).toFixed(1)), group: 'Budget' },
    ]);
    if (chart === 'column' || chart === 'bar') options.group = true;
    if (variant === 'stacked' && (chart === 'column' || chart === 'bar')) {
      delete options.group;
      options.stack = true;
    }
  }
  if (example.type === 'last' && variant === 'per-series') {
    data = data.flatMap((row, index) => [
      { ...row, group: 'Actual' },
      ...(index < 6 ? [{ ...row, [yField]: Number(row[yField]) * 0.7, group: 'Budget' }] : []),
    ]);
  }
  if (example.type === 'event') annotation.data = { [xField]: xValue(3) };
  if (example.type === 'event' && variant === 'multiple')
    annotation.data = [{ [xField]: xValue(1) }, { [xField]: xValue(5) }];
  if (
    example.type === 'event' &&
    (variant === 'intersections' || variant === 'coordinate' || variant === 'observation')
  ) {
    data = data.flatMap((row) => [
      { ...row, group: 'Actual' },
      { ...row, [yField]: Number((Number(row[yField]) * 0.7).toFixed(1)), group: 'Budget' },
    ]);
    annotation.label = 'Campaign launch';
    if (variant === 'coordinate') annotation.data = { [xField]: xValue(3), [yField]: 68 };
    if (variant === 'observation') annotation.data = { [xField]: xValue(3), group: 'Actual' };
  }
  if (example.type === 'contribution')
    annotation.data = [{ [xField]: xValue(3) }, { [xField]: xValue(data.length - 1) }];
  if (example.type === 'contribution' && variant === 'single')
    annotation.data = { [xField]: xValue(3) };
  if (example.type === 'pareto') {
    data = [0.35, 0.24, 0.16, 0.09, 0.07, 0.05, 0.04].map((value, index) => ({
      category: String(index + 1),
      value,
    }));
    options.axisXTitle = 'Cause rank';
    options.axisYTitle = 'Share of returns';
  }
  if (example.type === 'thresholdX') annotation.threshold = xValue(3);
  if (example.type === 'rangeX') annotation.range = [xValue(1), xValue(4)];
  if (example.type === 'rangeX' && variant === 'wide') annotation.range = [xValue(0), xValue(6)];
  if (example.type === 'thresholdX' && variant === 'position') annotation.threshold = xValue(1);
  if (example.type === 'target' && variant === 'path') {
    delete annotation.target;
    annotation.data = [35, 42, 50, 46, 60, 65, 72, 80].map((value, index) => ({
      [xField]: xValue(index),
      [yField]: value,
    }));
  }
  if (variant === 'selected') {
    annotation.data = data.slice(1, 5).map((row) => ({ [xField]: row[xField] }));
  }
  if (example.type === 'thresholdHighlight')
    annotation.direction = variant === 'below' ? 'below' : 'above';
  if (example.type === 'centroid' && variant === 'weighted') {
    data = data.map((row, index) => ({ ...row, weight: index + 1 }));
    annotation.weight = 'weight';
  }
  if (example.type === 'crossing') {
    data = [25, 45, 75, 65, 35, 20].map((value, index) => ({
      [xField]: index + 1,
      [yField]: value,
    }));
    annotation.direction = 'both';
    if (variant === 'series') {
      data = data.flatMap((row) => [
        { ...row, group: 'Actual' },
        { ...row, [yField]: 55, group: 'Budget' },
      ]);
      delete annotation.threshold;
      annotation.data = { series: [{ group: 'Actual' }, { group: 'Budget' }] };
    }
  }
  if (chart === 'table') {
    annotation.data = {
      field: 'value',
      column: 'value',
      ...(example.type === 'contribution' ? { row: annotation.data } : {}),
    };
  }
  Object.assign(
    annotation,
    parameterVariants[example.type as AnalysisType].find((item) => item.variant === variant)
      ?.options,
  );
  return { type: chart, data, ...options, annotations: [annotation] };
}
