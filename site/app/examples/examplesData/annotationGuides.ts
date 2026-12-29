import type { ExampleOption } from '../components/ExampleGuide';
import { SDK_AVAILABILITY } from '../sdk-availability';
import type { AnalysisType } from './annotations';

export const commonAnnotationOptions = [
  {
    property: 'label',
    valueType: 'string',
    typeHref: '/docs/reference/annotation-options#label',
    type: 'optional',
    description: 'Override the computed label; use an empty string to hide it.',
  },
  {
    property: 'style',
    valueType: 'AnnotationStyle',
    typeHref: '/docs/reference/annotation-options#annotation-style',
    type: 'optional',
    description:
      'Reuse the shared style definition with the fields supported by this annotation type.',
  },
  {
    property: 'format',
    valueType: 'string',
    typeHref: '/docs/reference/annotation-options#format',
    type: 'optional',
    description: 'D3 format for numbers in generated labels. Custom text stays unchanged.',
  },
] satisfies readonly ExampleOption[];

export function getAnnotationOptions(type: AnalysisType): readonly ExampleOption[] {
  if (type === 'sideColumns') return [];
  if (type === 'dumbbell')
    return [{ ...commonAnnotationOptions[1], valueType: "AnnotationStyle<'dumbbell'>" }];
  const numeric = !['topN', 'bottomN', 'group', 'centroid', 'trendLine'].includes(type);
  return commonAnnotationOptions
    .filter((option) => option.property !== 'format' || numeric)
    .map((option) =>
      option.property === 'style' ? { ...option, valueType: `AnnotationStyle<'${type}'>` } : option,
    );
}

const axisRangeGuide = {
  useCases: [
    'Show a meaningful interval along an axis.',
    'Highlight the part of a line or bar inside the interval.',
  ],
  notes: [
    'The unselected axis spans the plot. Numeric bounds must be finite and ordered.',
    'Both endpoints are included. On bar charts, X selects categories and Y selects values.',
    'Use style.fill to set the highlight color and style.fillOpacity: 0 to hide the background.',
  ],
  options: [
    {
      property: 'range',
      valueType: '[number, number] | [string, string]',
      type: 'required',
      description: 'Ordered numeric bounds, or time/category boundaries on the selected axis.',
    },
    {
      property: 'highlight',
      valueType: 'boolean',
      type: 'optional',
      defaultValue: 'false',
      sdkAvailability: SDK_AVAILABILITY.rangeHighlight,
      description:
        'Recolor line segments, points and parts of bars inside the bounds. Area fills stay unchanged.',
    },
  ],
} as const;

const intervalGuide = {
  useCases: [
    'Emphasize values within or beyond a reference interval.',
    'Keep the bounds visible while highlighting observations.',
  ],
  notes: [
    'rangeInside includes both endpoints; rangeOutside selects values strictly beyond the bounds. Heatmaps and tables highlight cells without a reference band.',
    'Dynamic bands are line-only. Missing bounds break the band, and dimOpacity affects unselected points, not the source line.',
    'Tables require data.field for calculation; data.row limits candidates and data.column selects the emphasized column.',
  ],
  options: [
    {
      property: 'range',
      valueType: '[number, number] | [string | number, number, number][]',
      type: 'required',
      description:
        'Use fixed [lower, upper] bounds, or on line charts pass [x, lower, upper] samples. Match the exact source X values.',
    },
    {
      property: 'data',
      valueType: 'Selection | TableMapping',
      type: 'optional',
      description: 'Optional chart selection; tables require a calculation mapping.',
    },
  ],
} satisfies {
  useCases: readonly string[];
  notes: readonly string[];
  options: readonly ExampleOption[];
};

export const annotationGuides = {
  dumbbell: {
    useCases: ['Compare before and after values across categories.'],
    notes: [
      'Use a string Y and two distinct groups per category. Ties keep both points without a line.',
    ],
    options: [],
  },
  sideColumns: {
    useCases: [
      'Show sample sizes alongside the values they describe.',
      'Show the gap between each actual value and its target on a bullet chart.',
    ],
    notes: [
      'Supply the field values in the data. For example, calculate each gap before rendering.',
      'Side columns do not add tooltip entries, even when space is too limited to show them.',
    ],
    options: [
      {
        property: 'columns',
        valueType: "{ field: string; title?: string; align?: 'left' | 'center' | 'right' }[]",
        type: 'required',
        description:
          'Choose a field for each column. Set title to an empty string to hide its heading.',
      },
      {
        property: 'columns[].align',
        valueType: "'left' | 'center' | 'right'",
        type: 'optional',
        sdkAvailability: SDK_AVAILABILITY.sideColumnAlign,
        description: 'Align text in columns to the right of the plot. Defaults to left.',
      },
    ],
  },
  maxX: {
    useCases: [
      'Identify the boundary observations on a numeric or time axis.',
      'Compare endpoints without relying on input order.',
    ],
    notes: [
      'X must be numeric or an ISO date; arbitrary category labels are not ordered numerically.',
      'All observations tied at the extreme are selected.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
    ],
  },
  minX: {
    useCases: [
      'Identify the boundary observations on a numeric or time axis.',
      'Compare endpoints without relying on input order.',
    ],
    notes: [
      'X must be numeric or an ISO date; arbitrary category labels are not ordered numerically.',
      'All observations tied at the extreme are selected.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
    ],
  },
  maxY: {
    useCases: [
      'Call attention to the highest or lowest measured value.',
      'Keep tied extremes visible in a comparison.',
    ],
    notes: [
      'All observations tied at the extreme are selected; filters use the original data fields.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
    ],
  },
  minY: {
    useCases: [
      'Call attention to the highest or lowest measured value.',
      'Keep tied extremes visible in a comparison.',
    ],
    notes: [
      'All observations tied at the extreme are selected; filters use the original data fields.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
    ],
  },
  first: {
    useCases: [
      'Mark the start or end of the input sequence.',
      'Explain the first or last observation after selection.',
    ],
    notes: [
      'Uses filtered input order, without sorting by X. Across multiple series, selection is overall rather than per series.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
    ],
  },
  last: {
    useCases: [
      'Mark the latest available observation in each series.',
      'Explain the final observation in a filtered selection.',
    ],
    notes: [
      'Without data, selects each visible series’ last valid observation in input order. Heatmaps select one final valid cell, not one per row or column.',
      'With data, selects only the last matching observation in input order across all series. No X sorting is applied.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
    ],
  },
  peak: {
    useCases: [
      'Find local turning points in an ordered trend.',
      'Suppress small fluctuations with prominence and spacing.',
    ],
    notes: [
      'Available on ordered line and area series. Missing observations break the sequence; endpoints are excluded.',
      'minDistance counts observations within each series, rather than pixels or elapsed time.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
      {
        property: 'minProminence',
        valueType: 'number',
        type: 'optional',
        description: 'Minimum prominence in original value units.',
        defaultValue: '0',
      },
      {
        property: 'minDistance',
        valueType: 'number',
        type: 'optional',
        description: 'Minimum spacing in observations within each series.',
        defaultValue: '1',
      },
    ],
  },
  valley: {
    useCases: [
      'Find local turning points in an ordered trend.',
      'Suppress small fluctuations with prominence and spacing.',
    ],
    notes: [
      'Available on ordered line and area series. Missing observations break the sequence; endpoints are excluded.',
      'minDistance counts observations within each series, rather than pixels or elapsed time.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
      {
        property: 'minProminence',
        valueType: 'number',
        type: 'optional',
        description: 'Minimum prominence in original value units.',
        defaultValue: '0',
      },
      {
        property: 'minDistance',
        valueType: 'number',
        type: 'optional',
        description: 'Minimum spacing in observations within each series.',
        defaultValue: '1',
      },
    ],
  },
  topN: {
    useCases: [
      'Highlight the leaders or the lowest values.',
      'Add ranks to a short list of observations.',
    ],
    notes: [
      'Ties retain input order. Selection returns at most n observations, rather than expanding tied ranks.',
      'Tables require data.field for calculation; data.row limits candidates and data.column selects the emphasized column.',
    ],
    options: [
      {
        property: 'n',
        valueType: 'number',
        type: 'required',
        description: 'Positive integer; selects at most n observations.',
      },
      {
        property: 'data',
        valueType: 'Selection | TableMapping',
        type: 'optional',
        description:
          'Charts optionally select candidates; tables require an explicit calculation field.',
      },
    ],
  },
  bottomN: {
    useCases: [
      'Highlight the leaders or the lowest values.',
      'Add ranks to a short list of observations.',
    ],
    notes: [
      'Ties retain input order. Selection returns at most n observations, rather than expanding tied ranks.',
      'Tables require data.field for calculation; data.row limits candidates and data.column selects the emphasized column.',
    ],
    options: [
      {
        property: 'n',
        valueType: 'number',
        type: 'required',
        description: 'Positive integer; selects at most n observations.',
      },
      {
        property: 'data',
        valueType: 'Selection | TableMapping',
        type: 'optional',
        description:
          'Charts optionally select candidates; tables require an explicit calculation field.',
      },
    ],
  },
  group: {
    useCases: [
      'Emphasize one named series in a comparison.',
      'Keep a complete series visible against the other groups.',
    ],
    notes: ['Select complete named series. Bars and columns must use grouped or stacked data.'],
    options: [
      {
        property: 'data',
        valueType: '{ group: string } | { group: string }[]',
        type: 'required',
        description: 'Names of the complete series to emphasize.',
      },
    ],
  },
  contribution: {
    useCases: [
      'Explain the share of selected additive values.',
      'Compare a selected subset with the complete input total.',
    ],
    notes: [
      'Requires nonnegative additive values. Share equals the selected sum divided by all input values; a zero total produces no annotation.',
      'Supply a selection, rather than a precomputed total or share.',
      'Tables require data.field for calculation; data.row limits candidates and data.column selects the emphasized column.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'Selection | TableMapping',
        type: 'required',
        description: 'Select observations to sum; tables also require field.',
      },
    ],
  },
  pareto: {
    useCases: ['Show which ranked causes account for a target share of the total.'],
    notes: [
      'Pass ranked column shares that sum to 1. GPT-Vis adds them in display order to draw the cumulative line.',
      'The first cumulative observation at or above the threshold is marked. Hiding the cumulative line also hides its marker and guide.',
    ],
    options: [
      {
        property: 'threshold',
        valueType: 'number',
        type: 'required',
        description: 'Inclusive cutoff from 0 to 1.',
      },
    ],
  },
  mean: {
    useCases: [
      'Put individual measurements in statistical context.',
      'Compare observations with a central reference.',
    ],
    notes: [
      'Calculations use finite values on the logical axis. Bars transpose that axis on screen.',
    ],
    options: [
      {
        property: 'axis',
        valueType: "'x' | 'y'",
        type: 'optional',
        description: 'Logical data axis, independent of chart transposition.',
        defaultValue: "'y'",
      },
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
    ],
  },
  median: {
    useCases: [
      'Put individual measurements in statistical context.',
      'Compare observations with a central reference.',
    ],
    notes: [
      'Calculations use finite values on the logical axis. Bars transpose that axis on screen.',
    ],
    options: [
      {
        property: 'axis',
        valueType: "'x' | 'y'",
        type: 'optional',
        description: 'Logical data axis, independent of chart transposition.',
        defaultValue: "'y'",
      },
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
    ],
  },
  quantile: {
    useCases: [
      'Show a percentile reference on the chart.',
      'Compare observations with a distribution cutoff.',
    ],
    notes: ['Uses R-7 linear interpolation over finite values; p must be between 0 and 1.'],
    options: [
      {
        property: 'p',
        valueType: 'number',
        type: 'required',
        description: 'Quantile probability in the inclusive interval [0, 1].',
      },
      {
        property: 'axis',
        valueType: "'x' | 'y'",
        type: 'optional',
        description: 'Logical data axis, independent of chart transposition.',
        defaultValue: "'y'",
      },
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
    ],
  },
  outlier: {
    useCases: ['Spot unusually high or low values.', 'Use IQR fences as an explicit outlier rule.'],
    notes: [
      'Each series needs at least four finite values. Scatter detection uses Y only.',
      'factor must be positive and finite; the default fence multiplier is 1.5.',
      'Tables require data.field for calculation; data.row limits candidates and data.column selects the emphasized column.',
    ],
    options: [
      {
        property: 'factor',
        valueType: 'number',
        type: 'optional',
        description: 'Positive IQR fence multiplier.',
        defaultValue: '1.5',
      },
      {
        property: 'data',
        valueType: 'Selection | TableMapping',
        type: 'optional',
        description: 'Charts optionally select candidates; tables require field.',
      },
    ],
  },
  trendLine: {
    useCases: ['Compare the overall trend with the trend in each facet.'],
    notes: [
      'The line spans the observed X range. It requires at least two distinct X values.',
      'Point colors do not split the fit. Toggling groups in the legend rescales the axes and refits the line to the visible points.',
    ],
    options: [
      {
        property: 'method',
        valueType: "'linear'",
        type: 'optional',
        description: 'Fit Y on X by ordinary least squares with an intercept. Defaults to linear.',
      },
    ],
  },
  centroid: {
    useCases: [
      'Show the calculated center of a scatter distribution.',
      'Use a weight field when observations have different importance.',
    ],
    notes: [
      'Scatter only. The cross marks a calculated coordinate, which may not be an observed point.',
      'Weights must be finite and nonnegative, with a positive total. Omit weight for the arithmetic center.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'Selection',
        type: 'optional',
        description:
          'Limit calculations to matching original observations; omit to use all input data.',
      },
      {
        property: 'weight',
        valueType: 'keyof T & string',
        type: 'optional',
        description: 'Original data field containing observation weights.',
      },
      {
        property: 'pulse',
        valueType: 'boolean',
        type: 'optional',
        description: 'Animate the marker halo; respects reduced-motion preferences.',
        defaultValue: 'true',
      },
    ],
  },
  thresholdX: {
    useCases: [
      'Mark a meaningful position along the logical X axis.',
      'Provide a fixed reference without selecting observations.',
    ],
    notes: [
      'Accepts a numeric value or an axis category/date string. Bars transpose logical X on screen.',
    ],
    options: [
      {
        property: 'threshold',
        valueType: 'string | number',
        type: 'required',
        description: 'Reference position on the logical X axis.',
      },
    ],
  },
  thresholdY: {
    useCases: [
      'Show a fixed numeric benchmark.',
      'Keep a reference visible without recoloring data.',
    ],
    notes: [
      'Uses a finite logical Y value. To emphasize threshold exceptions, use thresholdHighlight.',
    ],
    options: [
      {
        property: 'threshold',
        valueType: 'number',
        type: 'required',
        description: 'Finite numeric reference value.',
      },
      {
        property: 'span',
        valueType: '[number, number] | [string, string]',
        type: 'optional',
        sdkAvailability: SDK_AVAILABILITY.thresholdYSpan,
        description: 'Logical X-axis endpoints of the line. Omit to span the plot.',
      },
    ],
  },
  target: {
    useCases: [
      'Compare measurements with a fixed target.',
      'Draw a baseline that changes over the input sequence.',
    ],
    notes: [
      'Use either target or data, never both. A path needs at least two complete axis coordinates in input order.',
    ],
    options: [
      {
        property: 'target',
        valueType: 'number',
        type: 'optional',
        description: 'Fixed finite target; required unless data supplies a baseline path.',
      },
      {
        property: 'axis',
        valueType: "'x' | 'y'",
        type: 'optional',
        description: 'Logical data axis, independent of chart transposition.',
        defaultValue: "'y'",
      },
      {
        property: 'data',
        valueType: 'AnnotationData<T>[]',
        type: 'optional',
        description: 'Ordered baseline coordinates; required when target is omitted.',
      },
    ],
  },
  thresholdHighlight: {
    useCases: [
      'Emphasize measurements above or below a limit.',
      'Show the reference and the exception together.',
    ],
    notes: [
      'Line and area selections must include complete series; partial-series selection is not supported.',
      'Tables require data.field for calculation; data.row limits candidates and data.column selects the emphasized column.',
    ],
    options: [
      {
        property: 'threshold',
        valueType: 'number',
        type: 'required',
        description: 'Finite numeric reference value.',
      },
      {
        property: 'direction',
        valueType: "'above' | 'below'",
        type: 'optional',
        description: 'Choose which side of the threshold to emphasize.',
        defaultValue: "'above'",
      },
      {
        property: 'inclusive',
        valueType: 'boolean',
        type: 'optional',
        description: 'Include observations equal to the threshold.',
        defaultValue: 'false',
      },
      {
        property: 'data',
        valueType: 'Selection | TableMapping',
        type: 'optional',
        description: 'Optional chart selection; tables require a calculation mapping.',
      },
    ],
  },
  rangeX: axisRangeGuide,
  rangeY: axisRangeGuide,
  rangeInside: intervalGuide,
  rangeOutside: intervalGuide,
  quadrant: {
    useCases: [
      'Divide a scatter plot into four decision regions.',
      'Name regions using your own business vocabulary.',
    ],
    notes: [
      'Scatter only. Supply the divider intersection using both original numeric axis fields.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'AnnotationData<T>',
        type: 'required',
        description: 'Complete numeric divider coordinates using original axis field names.',
      },
      {
        property: 'labels',
        valueType: 'Partial<Record<Quadrant, string>>',
        type: 'optional',
        description: 'Names for topRight, topLeft, bottomLeft, and bottomRight.',
      },
      {
        property: 'highlight',
        valueType: "'topRight' | 'topLeft' | 'bottomLeft' | 'bottomRight'",
        type: 'optional',
        sdkAvailability: SDK_AVAILABILITY.quadrantHighlight,
        description:
          'Shade one region and keep the dividers and labels. Omit to shade all four regions.',
      },
    ],
  },
  event: {
    useCases: [
      'Mark a known launch, incident, or milestone.',
      'Align a supplied event position with a trend.',
    ],
    notes: [
      'Events are supplied by the caller, not detected. Unresolved or ambiguous observation selectors are skipped.',
      'On line and area charts, supplying only the event-axis position marks the line and reads each series where it intersects that line.',
      'A full coordinate marks the supplied point without snapping it to a series. A unique observation selector marks the visible source point.',
      'Explicit points replace automatic intersections on the same event line. For only a reference line, use path; for only a point, use point.',
    ],
    options: [
      {
        property: 'data',
        valueType: 'Selection',
        type: 'required',
        description: 'Axis positions, complete coordinates, or unique original-data selectors.',
      },
      {
        property: 'axis',
        valueType: "'x' | 'y'",
        type: 'optional',
        description: 'Logical axis along which event positions are marked.',
        defaultValue: "'x'",
      },
    ],
  },
  crossing: {
    useCases: [
      'Find where a trend crosses a fixed threshold.',
      'Show where two unstacked series intersect.',
    ],
    notes: [
      'Line and area only, with unstacked series. Use either a finite threshold or exactly two source-series selectors.',
      'Missing observations break crossings. Direction compares the first selected series against the second.',
      'Crossing markers have no coordinate readouts or labels by default. Set label to add an explanation.',
    ],
    options: [
      {
        property: 'threshold',
        valueType: 'number',
        type: 'optional',
        description: 'Fixed finite reference; omit when comparing two series.',
      },
      {
        property: 'data',
        valueType: 'Selection | { series: [AnnotationData<T>, AnnotationData<T>] }',
        type: 'optional',
        description:
          'Optional threshold candidates, or exactly two complete source-series selectors.',
      },
      {
        property: 'direction',
        valueType: "'up' | 'down' | 'both'",
        type: 'optional',
        description: 'Filter upward crossings, downward crossings, or both.',
        defaultValue: "'both'",
      },
      {
        property: 'pulse',
        valueType: 'boolean',
        type: 'optional',
        description: 'Animate the marker halo; respects reduced-motion preferences.',
        defaultValue: 'true',
      },
    ],
  },
} satisfies Record<
  AnalysisType,
  { useCases: readonly string[]; notes: readonly string[]; options: readonly ExampleOption[] }
>;
