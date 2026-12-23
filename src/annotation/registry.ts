import type { DataLabelConfig, TooltipConfig } from '../types';
import type { Annotation, RendererAnnotationOptions } from '../types/annotation';
import type { ChartType } from '../types/theme';
import {
  bottomN,
  centroid,
  connector,
  contribution,
  crossing,
  dumbbell,
  event,
  first,
  group,
  highlight,
  last,
  maxX,
  maxY,
  mean,
  median,
  minX,
  minY,
  outlier,
  pareto,
  path,
  peak,
  point,
  quadrant,
  quantile,
  range,
  rangeInside,
  rangeOutside,
  rangeX,
  rangeY,
  sideColumns,
  target,
  text,
  thresholdHighlight,
  thresholdX,
  thresholdY,
  topN,
  valley,
} from './components';
import { mergeAnnotations, mergeResults, type AnnotationGroup } from './merge';
import type {
  G2AnnotationContext,
  G6AnnotationContext,
  MarkOptions,
  SummaryContext,
  TableContext,
} from './runtime';
import type { AxisExtent } from './scale';

interface AnnotationContexts<T extends object> {
  g2: G2AnnotationContext<T>;
  g6: G6AnnotationContext<T>;
  table: TableContext<T>;
  summary: SummaryContext;
}

type AnnotationRenderer = keyof AnnotationContexts<object>;
type AnnotationType = Annotation['type'];

type ComponentRenderer<K extends AnnotationType> = {
  [R in AnnotationRenderer]: Extract<
    RendererAnnotationOptions<object, R>,
    { type: K }
  > extends never
    ? never
    : R;
}[AnnotationRenderer];

/** Internal renderer constraints keep table mappings out of statistical-chart suggestions. */
export type RendererAnnotation<
  T extends object,
  R extends AnnotationRenderer,
  C extends ChartType | undefined = undefined,
> = [C] extends [undefined]
  ? RendererAnnotationOptions<T, R>
  : Extract<
      Extract<C, (typeof range.bandCharts)[number]> extends never
        ? Exclude<
            RendererAnnotationOptions<T, R>,
            { type: 'range' | 'rangeInside' | 'rangeOutside'; range: unknown[][] }
          >
        : RendererAnnotationOptions<T, R>,
      { type: SupportedAnnotationType<Exclude<C, undefined>> }
    >;

type SupportedAnnotationType<C extends ChartType> = {
  [K in AnnotationType]: Extract<C, (typeof components)[K]['charts'][number]> extends never
    ? never
    : K;
}[AnnotationType];

/** Expansion reads source data and defaults; only deferred drawing can change a scene. */
interface AnnotationSources<T extends object> {
  g2: Pick<G2AnnotationContext<T>, 'mapping' | 'defaults' | 'chartType' | 'locale'> &
    Partial<Pick<G2AnnotationContext<T>, 'sourceMarks' | 'isVisible'>>;
  g6: Pick<G6AnnotationContext<T>, 'chartType' | 'data'>;
  table: Pick<TableContext<T>, 'chartType' | 'data' | 'defaults' | 'locale'>;
  summary: SummaryContext;
}

export interface AnnotationResult {
  marks?: MarkOptions[];
  scaleExtents?: AxisExtent[];
  update?: () => void;
  cleanup?: () => void;
}

type DrawArgs<K extends AnnotationType, R extends AnnotationRenderer, T extends object> = [
  annotations: Extract<RendererAnnotation<T, R>, { type: K }>[],
  context: AnnotationContexts<T>[R],
];

export type AnnotationDraw<K extends AnnotationType, R extends AnnotationRenderer> = <
  T extends object,
>(
  ...args: DrawArgs<K, R, T>
) => AnnotationResult;

type DrawForRows<K extends AnnotationType, R extends AnnotationRenderer, T extends object> = (
  ...args: DrawArgs<K, R, T>
) => AnnotationResult;

/** Components return configurations and/or deferred drawing, never drawing during preparation. */
export type AnnotationComponent<
  K extends AnnotationType,
  R extends AnnotationRenderer = ComponentRenderer<K>,
> = {
  [P in R]: <T extends object>(
    annotations: Extract<RendererAnnotation<T, P>, { type: K }>[],
    context: AnnotationSources<T>[P],
  ) => PrepareResult<RendererAnnotation<T, P>, DrawForRows<K, P, T>>;
};

type PrepareResult<A, Draw> = (A | Draw)[] | Draw;
type DrawingEntry<T extends object, R extends AnnotationRenderer> = {
  annotation: RendererAnnotation<T, R>;
  draw: AnnotationGroup<RendererAnnotation<T, R>, AnnotationContexts<T>[R]>['draw'];
};

type PreparationEntry<T extends object, R extends AnnotationRenderer> = {
  annotation: RendererAnnotation<T, R>;
  prepare: (
    annotations: RendererAnnotation<T, R>[],
    context: AnnotationSources<T>[R],
  ) => PrepareResult<RendererAnnotation<T, R>, DrawingEntry<T, R>['draw']>;
};

const drawingComponents = {
  path,
  range,
  connector,
  point,
  text,
  highlight,
  thresholdHighlight,
  pareto,
  dumbbell,
  sideColumns,
};

const cartesianCharts = ['line', 'area', 'column', 'bar', 'scatter'] as const;

/** Registration is the single source for chart support in both types and runtime checks. */
const components = {
  path: {
    component: path as AnnotationComponent<'path', 'g2' | 'g6'>,
    charts: [...cartesianCharts, 'histogram', 'network-graph'],
  },
  range: { component: range as AnnotationComponent<'range', 'g2'>, charts: cartesianCharts },
  connector: {
    component: connector as AnnotationComponent<'connector', 'g2' | 'g6'>,
    charts: [...cartesianCharts, 'network-graph'],
  },
  dumbbell: { component: dumbbell, charts: ['scatter'] },
  sideColumns: { component: sideColumns, charts: ['bar', 'column', 'scatter', 'bullet'] },
  point: {
    component: point as AnnotationComponent<'point', 'g2' | 'g6'>,
    charts: [...cartesianCharts, 'network-graph'],
  },
  text: {
    component: text as AnnotationComponent<'text', 'g2' | 'g6'>,
    charts: [...cartesianCharts, 'network-graph'],
  },
  highlight: {
    component: highlight as AnnotationComponent<'highlight'>,
    charts: [...cartesianCharts, 'pie', 'heatmap', 'network-graph', 'table', 'summary'],
  },
  mean: { component: mean, charts: cartesianCharts },
  median: { component: median, charts: cartesianCharts },
  quantile: { component: quantile, charts: cartesianCharts },
  thresholdX: { component: thresholdX, charts: [...cartesianCharts, 'histogram'] },
  thresholdY: { component: thresholdY, charts: cartesianCharts },
  target: { component: target, charts: cartesianCharts },
  event: { component: event, charts: ['line', 'area', 'column', 'bar'] },
  rangeX: { component: rangeX, charts: cartesianCharts },
  rangeY: { component: rangeY, charts: cartesianCharts },
  quadrant: { component: quadrant, charts: ['scatter'] },
  centroid: { component: centroid, charts: ['scatter'] },
  crossing: { component: crossing, charts: ['line', 'area'] },
  maxX: { component: maxX, charts: cartesianCharts },
  minX: { component: minX, charts: cartesianCharts },
  maxY: { component: maxY, charts: cartesianCharts },
  minY: { component: minY, charts: cartesianCharts },
  first: { component: first, charts: [...cartesianCharts, 'heatmap'] },
  last: { component: last, charts: [...cartesianCharts, 'heatmap'] },
  peak: { component: peak, charts: ['line', 'area'] },
  valley: { component: valley, charts: ['line', 'area'] },
  topN: { component: topN, charts: [...cartesianCharts, 'pie', 'heatmap', 'table'] },
  bottomN: { component: bottomN, charts: [...cartesianCharts, 'pie', 'heatmap', 'table'] },
  thresholdHighlight: {
    component: thresholdHighlight,
    charts: [...cartesianCharts, 'heatmap', 'table'],
  },
  rangeInside: { component: rangeInside, charts: [...cartesianCharts, 'heatmap', 'table'] },
  rangeOutside: { component: rangeOutside, charts: [...cartesianCharts, 'heatmap', 'table'] },
  outlier: { component: outlier, charts: [...cartesianCharts, 'heatmap', 'table'] },
  group: { component: group, charts: cartesianCharts },
  contribution: {
    component: contribution,
    charts: [...cartesianCharts, 'pie', 'heatmap', 'table'],
  },
  pareto: { component: pareto, charts: ['column'] },
} as const satisfies {
  [K in AnnotationType]: {
    component: AnnotationComponent<K>;
    charts: readonly ChartType[];
  };
};

/** @internal Read the registered chart support without exposing component implementations. */
export function getAnnotationSupport() {
  return Object.entries(components).map(([type, { charts }]) => ({ type, charts }));
}

function getRegisteredComponent(chartType: ChartType, type: AnnotationType) {
  if (!Object.prototype.hasOwnProperty.call(components, type)) return;
  const { component, charts } = components[type];
  if ((charts as readonly ChartType[]).includes(chartType)) return component;
}

/** An annotation can supply a measure default, independently of its own label format. */
export function resolveAnnotationFormats(
  chartType: ChartType,
  {
    annotations,
    axisYFormat,
    label,
    tooltip,
  }: {
    annotations?: readonly Pick<Annotation, 'type'>[];
    axisYFormat?: string;
    label?: DataLabelConfig;
    tooltip?: TooltipConfig;
  },
) {
  for (const { type } of annotations ?? []) {
    const component = getRegisteredComponent(chartType, type);
    if (!component || !('defaultValueFormat' in component)) continue;
    const format = component.defaultValueFormat;
    return {
      axisYFormat: axisYFormat ?? format,
      label: label === undefined || label === true ? { format } : label,
      tooltip: tooltip ?? { format },
    };
  }
  return { axisYFormat, label, tooltip };
}

export function renderAnnotations<T extends object, R extends AnnotationRenderer>(
  renderer: R,
  annotations: RendererAnnotation<T, R>[],
  context: AnnotationContexts<T>[R],
): AnnotationResult {
  const prepared = prepareAnnotations<T, R>(renderer, annotations, context);
  const groups = mergeAnnotations(prepared);
  return drawAnnotations<T, R>(groups, context);
}

/** Expand semantic configurations and prepare deferred drawing without changing the scene. */
export function prepareAnnotations<T extends object, R extends AnnotationRenderer>(
  renderer: R,
  annotations: RendererAnnotation<T, R>[],
  context: AnnotationSources<T>[R],
): DrawingEntry<T, R>[] {
  const expanded = expandAnnotations<T, R>(renderer, annotations, context);
  // Group selections before deriving points; the final merge groups the resulting drawing tasks.
  const groups = mergeAnnotations(expanded);
  return groups.flatMap(({ annotations, prepare }) => {
    const result = prepare(annotations, context);
    return (Array.isArray(result) ? result : [result]).flatMap((prepared): DrawingEntry<T, R>[] =>
      typeof prepared === 'function'
        ? annotations.map((annotation) => ({ annotation, draw: prepared }))
        : prepareAnnotations<T, R>(renderer, [prepared], context),
    );
  });
}

export function drawAnnotations<T extends object, R extends AnnotationRenderer>(
  groups: AnnotationGroup<RendererAnnotation<T, R>, AnnotationContexts<T>[R]>[],
  context: AnnotationContexts<T>[R],
): AnnotationResult {
  return mergeResults(groups.map(({ annotations, draw }) => draw(annotations, context)));
}

/** Validate registered annotation support before replacing an existing scene. */
export function validateAnnotationTypes(
  renderer: AnnotationRenderer,
  chartType: ChartType,
  annotations: readonly Pick<Annotation, 'type'>[],
): void {
  for (const { type } of annotations) resolveAnnotationPreparation(renderer, chartType, type);
}

function resolveAnnotationPreparation(
  renderer: AnnotationRenderer,
  chartType: ChartType,
  type: AnnotationType,
) {
  const component = getRegisteredComponent(chartType, type);
  // The registry preserves the type/renderer pairing; erase it only at this dynamic lookup.
  const prepare =
    component && (component as Partial<AnnotationComponent<AnnotationType>>)[renderer];
  if (!prepare) throw new Error(`Unsupported ${chartType} annotation type: ${type}.`);
  return prepare;
}

/** Semantic sugar expands into native capabilities; their preparation waits for merged selections. */
function expandAnnotations<T extends object, R extends AnnotationRenderer>(
  renderer: R,
  annotations: RendererAnnotation<T, R>[],
  context: AnnotationSources<T>[R],
): PreparationEntry<T, R>[] {
  // Validate the whole batch before expanding any semantic component or changing a scene.
  const entries = annotations.map((annotation): PreparationEntry<T, R> => ({
    annotation,
    prepare: resolveAnnotationPreparation(
      renderer,
      context.chartType,
      annotation.type,
    ) as PreparationEntry<T, R>['prepare'],
  }));
  return entries.flatMap((entry) => {
    const { annotation, prepare } = entry;
    if (Object.prototype.hasOwnProperty.call(drawingComponents, annotation.type)) return [entry];
    const result = prepare([annotation], context);
    if (typeof result === 'function')
      throw new Error('Semantic annotations must return configurations.');
    return result.flatMap((config) => {
      if (typeof config === 'function')
        throw new Error('Semantic annotations must return configurations.');
      return expandAnnotations<T, R>(renderer, [config], context);
    });
  });
}
