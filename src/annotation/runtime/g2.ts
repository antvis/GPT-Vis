import type {
  Chart,
  Filter,
  G2Context,
  G2Spec,
  MarkComponent,
  ShapeComponent,
  SingleMark,
} from '@antv/g2';
import { getAnnotationStyle } from '../../theme/annotation';
import type { getThemeObject } from '../../theme/g2';
import type { ChartType, TooltipConfig } from '../../types';
import type { Annotation, AnnotationData } from '../../types/annotation';
import type { ConnectorShape } from '../components/connector';
import { drawLabelColors } from '../label';
import {
  pixelTolerance,
  placeLabel,
  pointCenter,
  routeLeader,
  sameAnchor,
  type Box,
  type Point,
  type Segment,
} from '../layout';
import { createMarkPaint } from '../paint';
import type { RendererAnnotation } from '../registry';
import { renderAnnotations } from '../registry';
import { applySourceDomains, extendSourceScales, type AxisExtent, type Domains } from '../scale';
import { createPointPulse, selectUniqueAnchor } from '../utils';
import type { AnnotationBindingOptions } from './index';

type View = NonNullable<G2Context['views']>[number];
type LabelTransform = NonNullable<View['labelTransform']>;
type LayoutLabel = Parameters<LabelTransform>[0][number];
export type MarkOptions = NonNullable<Parameters<MarkComponent>[0]>;
export type Scene = NonNullable<Parameters<ShapeComponent>[1]>['document'];
type Shape = ReturnType<ReturnType<ShapeComponent>>;
const markLayers = { region: -1, base: 0, reference: 1, point: 0, symbol: 2, text: 1 };
const lineLayers = { ...markLayers, halo: 2, point: 3, symbol: 3, text: 4, label: 4 };
/** Rendering stays independent of the growing set of public analysis configurations. */
type MarkAnnotation<T extends object> =
  | Extract<Annotation<T>, { type: 'path' | 'range' | 'connector' | 'point' | 'text' }>
  | Extract<RendererAnnotation<T, 'g2'>, { type: 'highlight' }>;
const defaultMarkLayers: Partial<Record<MarkAnnotation<object>['type'], keyof typeof markLayers>> =
  {
    range: 'region',
    text: 'text',
  };
export type MarkElement = Shape & {
  markType: unknown;
  __data__: { points: Point[]; data?: object; seriesIndex?: number[] };
  __removed__?: boolean;
};

export type LabelElement = Shape & {
  __data__: { dependentElement?: MarkElement };
};

type PlotSize = { width: number; height: number };
type LayoutSpace = { insetTop: number; marginRight?: number };
type MeasureLayout = (plot?: PlotSize) => LayoutSpace;
type TooltipItem<T> = (row: T) => { name: string; value: string };

export interface G2AnnotationContext<T extends object> {
  mini?: boolean;
  /** Share one derived value across geometry and styling for each source snapshot. */
  deriveVisibleData<R>(compute: (rows: readonly T[]) => R): () => R;
  requestPointDimming(active: () => boolean): void;
  reserveLayout(measure: MeasureLayout): void;
  appendTooltipItems(items: TooltipItem<T>[]): void;
  chart: Chart;
  viewOptions: MarkOptions;
  chartType: ChartType;
  locale?: string;
  tooltip?: TooltipConfig;
  defaults: ReturnType<typeof getAnnotationStyle>;
  sourceMarks: MarkOptions[];
  /** Original fields and data remain internal to the chart runtime. */
  mapping: {
    x: keyof T & string;
    y: keyof T & string;
    /** Quantitative mark value when the Y axis is a category rather than the measure. */
    value?: keyof T & string;
    data: T[];
    /** Optional input rows used to resolve selectors before restricting them to drawable data. */
    selectorData?: T[];
    interval?: boolean;
    series?: keyof T & string;
  };
  position(
    data: AnnotationData<T>,
    coordinate: View['coordinate'],
    useSourceGeometry?: boolean,
  ): Point | undefined;
  color(data: AnnotationData<T>): string;
  axisValue(axis: 'x' | 'y', value: unknown, center?: boolean): number;
  tryAxisValue(
    axis: 'x' | 'y',
    value: unknown,
    center?: boolean,
    withinDomain?: boolean,
  ): number | undefined;
  axisInvert(axis: 'x' | 'y', value: number, tolerance: number): unknown;
  bandWidth(axis: 'x' | 'y', value: unknown): number;
  onlyAxisFields(data: object): boolean;
  createMark(annotation: MarkAnnotation<T>, definition: G2MarkDefinition): MarkOptions;
  getTextStyle(
    annotation: MarkAnnotation<T>,
  ): Record<string, unknown> & { wordWrapWidth(): number };
  getScene(): Scene;
  paint: Pick<ReturnType<typeof createMarkPaint>, 'transform' | 'overlay' | 'pointColorAt'>;
  getSourceData(element: MarkElement): T[];
  isVisible(data: AnnotationData<T>): boolean;
  getCoordinate(): View['coordinate'];
  getGeometry(data: T): { points: Point[]; y?: number; y1?: number } | undefined;
  getSeriesGeometry(): { points: Point[]; color?: string }[];
  /** Sample the native line in screen pixels, preserving gaps as separate paths. */
  sampleLine(
    points: Point[],
    coordinate: View['coordinate'],
    style?: MarkOptions['style'],
  ): Point[][];
}

type PointEffect = {
  inheritStroke?: boolean;
  size: number;
  radius: number;
  fallbackColor: string;
  sourceColor?: (index: number) => string;
  nativePoint?: 'reuse' | ReadonlySet<object>;
  colorChannel: 'fill' | 'stroke';
  fill?: string;
  outline?: string;
  dimOpacity?: number;
  pulse?: boolean;
  halo: boolean;
};

interface G2MarkDefinition {
  nativeType: keyof ReturnType<typeof getThemeObject>['theme'];
  geometry(native: SingleMark): SingleMark;
  shape?: string;
  draw?: (scene: Scene) => Shape;
  decorate?: (element: Shape, points: number[][]) => void;
  style: Record<string, unknown>;
  encode?: MarkOptions['encode'];
  label?: Record<string, unknown> | false;
  labelGap?: number;
  layer?: keyof typeof markLayers;
  point?: PointEffect;
  trackGeometry?: (points: number[][][]) => void;
  clip?: boolean;
  /** Resolve annotation-only data after source scales and geometry are available. */
  data?: (coordinate: View['coordinate']) => object[];
}

function tryAxisValue(
  scale: View['scale'][string] | undefined,
  value: unknown,
  center = true,
  withinDomain = false,
) {
  if (!scale || value == null || (typeof value === 'number' && !Number.isFinite(value)))
    return undefined;
  const { domain, type } = scale.getOptions();
  if ((type === 'band' || type === 'point' || type === 'ordinal') && !domain.includes(value))
    return undefined;
  if (withinDomain) {
    const start = domain?.[0];
    const end = domain?.at(-1);
    if (
      typeof value !== 'number' ||
      typeof start !== 'number' ||
      typeof end !== 'number' ||
      value < Math.min(start, end) ||
      value > Math.max(start, end)
    )
      return undefined;
  }
  const mapped = Number(scale.map(value)) + (center ? (scale.getBandWidth?.(value) ?? 0) / 2 : 0);
  return Number.isFinite(mapped) ? mapped : undefined;
}

function axisValue(scale: View['scale'][string], value: unknown, center = true) {
  const mapped = tryAxisValue(scale, value, center);
  if (mapped === undefined)
    throw new Error(`Invalid annotation: cannot resolve axis value ${String(value)}.`);
  return mapped;
}

/** A stateless factory can be shared; each mark carries its own capture callback. */
const annotationSource = ({ capture }: { capture: ReturnType<typeof Filter> }) => capture;

/** Replace annotation declarations rather than deep-merging stale styles and mark types. */
function replaceOptions(chart: Chart, options: G2Spec) {
  chart.children = [];
  chart.map(() => ({}));
  chart.options(options);
}

function splitSourceOptions(options: MarkOptions): {
  baseMarks: MarkOptions[];
  viewOptions: MarkOptions;
} {
  if (options.type === 'view') {
    const { data, encode, scale, transform = [], children, ...viewOptions } = options;
    const baseMarks = (children as MarkOptions[]).map((mark) => ({
      ...mark,
      data: mark.data ?? data,
      encode: { ...encode, ...mark.encode },
      scale: { ...scale, ...mark.scale },
      transform: [...transform, ...(mark.transform ?? [])],
    }));
    return { baseMarks, viewOptions };
  }
  const {
    type,
    data,
    encode,
    scale,
    transform,
    style,
    labels,
    tooltip,
    state,
    animate,
    ...viewOptions
  } = options;
  const baseMarks = [
    { type, data, encode, scale, transform, style, labels, tooltip, state, animate },
  ];
  return { baseMarks, viewOptions };
}

export interface G2AnnotationOptions<T extends object> {
  renderer: 'g2';
  mini?: boolean;
  /** Composite charts can route annotation details to a dedicated hover mark. */
  tooltipMarkKey?: string;
  chartType: ChartType;
  chart: Chart;
  locale?: string;
  tooltip?: TooltipConfig;
  annotations?: RendererAnnotation<T, 'g2'>[];
  mapping: G2AnnotationContext<T>['mapping'];
  themeObject: ReturnType<typeof getThemeObject>;
  layout?: AnnotationLayout;
}

export interface AnnotationLayout {
  extents?: AxisExtent[];
  paddingRight?: number;
  insetTop?: number;
  apply?: (domains: Domains) => void;
}

/** Bind native marks, source coordinates and shared label layout to a G2 chart. */
export function bindAnnotations<T extends object>(
  binding: AnnotationBindingOptions<T>,
): (() => void) | undefined {
  if (binding.renderer !== 'g2') return;
  const { chart, chartType, locale, annotations, mapping, themeObject, layout } = binding;
  if (!annotations?.length) return () => {};
  const options = chart.options() as MarkOptions;
  const { baseMarks, viewOptions } = splitSourceOptions(options);
  const [source] = baseMarks;
  const defaults = getAnnotationStyle(themeObject);
  const library = chart.getContext().library!;
  let disposed = false;

  // G2 supplies the filtered rows and geometry before resolving annotation marks.
  let visibleData: T[] = [];
  const updateDerived: ((rows: readonly T[]) => void)[] = [];
  let sourceGeometry: {
    data: T;
    points: Point[];
    seriesIndex?: number[];
    color?: string;
    y?: number;
    y1?: number;
  }[] = [];
  let sourceRows: T[] = [];
  let sourceScale: View['scale'] | undefined;
  let plotWidth = 0;
  let plotHeight = 0;
  let labelGutter = 0;
  let coordinate: View['coordinate'];

  function scaleFor(axis: 'x' | 'y') {
    if (!sourceScale) throw new Error('G2 annotations can resolve axes only after source layout.');
    return sourceScale[axis];
  }

  // G2 legend filtering runs before this transform; capture its current source rows.
  const capture: ReturnType<typeof Filter> = (index, mark) => {
    if (disposed) return [index, mark];
    sourceRows = mark.data;
    visibleData = index.map((i) => mark.data[i]);
    for (const update of updateDerived) update(visibleData);
    return [index, mark];
  };

  const originalRows = new Set(mapping.data);
  const onlyAxisFields = (data: object) =>
    Object.keys(data).every((key) => key === mapping.x || key === mapping.y);
  const mappedPosition = (row: AnnotationData<T>): Point | undefined => {
    const x = tryAxisValue(sourceScale?.x, row[mapping.x]);
    const y = tryAxisValue(sourceScale?.y, row[mapping.y]);
    return x === undefined || y === undefined ? undefined : [x, y];
  };
  const position = (
    data: AnnotationData<T>,
    coordinate: View['coordinate'],
    useSourceGeometry = false,
  ): Point | undefined => {
    if (
      !useSourceGeometry &&
      data[mapping.x] !== undefined &&
      data[mapping.y] !== undefined &&
      onlyAxisFields(data)
    )
      return mappedPosition(data);
    const row =
      useSourceGeometry && originalRows.has(data as T)
        ? (data as T)
        : selectUniqueAnchor(mapping.data, data);
    if (!row) return undefined;
    const same = (datum: T) =>
      useSourceGeometry && originalRows.has(datum)
        ? datum === row
        : Object.entries(row).every(([key, value]) => datum[key as keyof T] === value);
    if (!visibleData.some(same)) return undefined;
    if (!mapping.interval && source.type !== 'interval') {
      if (source.type === 'point' && (useSourceGeometry || source.encode?.dy)) {
        const points = sourceGeometry.find(({ data }) => data && same(data))?.points;
        if (points?.length) {
          const position = coordinate.invert(pointCenter(points)) as Point;
          return position.every(Number.isFinite) ? position : undefined;
        }
      }
      const index = sourceRows.findIndex(same);
      const series = sourceGeometry.find((item) => item.seriesIndex?.includes(index));
      if (series) {
        const point = series.points?.[series.seriesIndex!.indexOf(index)];
        if (!point?.every(Number.isFinite)) return undefined;
        const position = coordinate.invert(point) as Point;
        return position.every(Number.isFinite) ? position : undefined;
      }
      return mappedPosition(row);
    }
    const target = sourceGeometry.find(({ data }) => same(data));
    if (!target) return undefined;
    if (chartType === 'pie') {
      // Theta's scaled y/y1 channels retain the true angles even when an inner
      // vertex collapses to the centre or a sector spans the entire circle.
      const { y, y1 } = target;
      if (!Number.isFinite(y) || !Number.isFinite(y1) || y === y1) return undefined;
      return [0.5, (y! + y1!) / 2];
    }
    if (coordinate.getOptions().transformations?.some(([type]) => type === 'polar')) {
      const from = coordinate.invert(target.points[0]) as Point;
      const to = coordinate.invert(target.points[2]) as Point;
      // Theta intervals span the angular y channel. Unwrap sectors crossing the seam.
      const end = to[1] < from[1] - 1e-6 ? to[1] + 1 : to[1];
      return [(from[0] + to[0]) / 2, ((from[1] + end) / 2) % 1];
    }
    const [a, b] = target.points;
    // Invert the actual interval endpoint, retaining stack, dodge and transpose.
    return coordinate.invert([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) as Point;
  };

  function getTextStyle(annotation: MarkAnnotation<T>) {
    const label = defaults.labels[annotation.type];
    const fontSize = annotation.style?.labelFontSize ?? defaults.labelFontSize;
    return {
      fill: annotation.style?.labelFill ?? label.fill,
      // Keep annotation labels legible when G2's base label theme dims text.
      opacity: 1,
      fillOpacity: 1,
      fontFamily: defaults.fontFamily,
      fontSize,
      fontWeight: label.fontWeight,
      lineHeight: Math.ceil(fontSize * 1.5),
      wordWrap: true,
      wordWrapWidth: () =>
        Math.max(fontSize, Math.min(label.maxWidth, plotWidth) - label.padding[1] * 2),
      maxLines: Infinity,
      textOverflow: 'clip',
      pointerEvents: 'none',
    };
  }

  const layers =
    chartType === 'line' || (chartType === 'area' && binding.mini) ? lineLayers : markLayers;
  let pointEffects: ReturnType<typeof createPointEffects> | undefined;
  const paint = createMarkPaint(themeObject.point.colorChannel);

  /** Components describe each mark; the runtime binds native geometry and display layers. */
  function createMark(annotation: MarkAnnotation<T>, definition: G2MarkDefinition): MarkOptions {
    const { nativeType, style, point } = definition;
    const effects = point ? (pointEffects ??= createPointEffects(context)) : undefined;
    const layer =
      definition.layer ?? defaultMarkLayers[annotation.type] ?? (point ? 'point' : 'base');
    const native = library[`mark.${nativeType}`] as MarkComponent;
    const type: MarkComponent = (options) => {
      const geometry = definition.geometry(native(options) as SingleMark);
      return (index, scale, value, coordinate) => {
        if (disposed) return [[], []];
        if (definition.data) {
          const data = definition.data(coordinate);
          // G2 reads this same array when attaching native elements and labels to geometry.
          const rows = options!.data as object[];
          rows.length = 0;
          rows.push(...data);
          index = data.map((_, i) => i);
          // Native shapes read these same channels after geometry, including every marker's size.
          for (const [channel, values] of Object.entries(value))
            value[channel] = data.map(() => values[0] ?? definition.encode?.[channel]);
        }
        const resolved = geometry(index, scale, value, coordinate);
        definition.trackGeometry?.(resolved[1]);
        if (point) effects?.trackGeometry(point, resolved[1], coordinate);
        return resolved;
      };
    };
    const shapeName = definition.shape ?? native.props!.defaultShape!;
    const shape = native.props!.shape![shapeName];
    const themedShape: ShapeComponent = (options, shapeContext) => {
      const draw = shape(options, shapeContext);
      return (points, value) => {
        const element = definition.draw
          ? definition.draw(shapeContext!.document)
          : draw(points, value, {
              color: themeObject.theme.color,
              ...(themeObject.theme[nativeType]?.[shapeName] ??
                themeObject.theme[nativeType]?.[native.props!.defaultShape!]),
            });
        element.setAttribute('annotationKind', annotation.type);
        if (point) effects?.decorate(element, points, point, value.index ?? 0);
        definition.decorate?.(element, points);
        return element;
      };
    };
    themedShape.props = shape.props;
    type.props = { ...native.props, defaultShape: shapeName, shape: { [shapeName]: themedShape } };
    const label = defaults.labels[annotation.type];
    const gap = label.gap + (definition.labelGap ?? 0);
    const showLabel =
      definition.label !== false &&
      annotation.label !== '' &&
      (annotation.label !== undefined || definition.label?.text !== undefined);
    return {
      type,
      data: Array.isArray(annotation.data) ? annotation.data : [annotation.data],
      encode: { x: () => 0, y: () => 0, ...definition.encode },
      // Resolved positions never contribute to the main-axis domains.
      scale: {
        x: { type: 'linear', domain: [0, 1], range: [0, 1], key: 'annotation-x' },
        y: { type: 'linear', domain: [0, 1], range: [0, 1], key: 'annotation-y' },
        color: { key: 'annotation-color' },
        size: { type: 'identity' },
      },
      axis: false,
      legend: false,
      tooltip: false,
      animate: false,
      zIndex: layers[layer],
      clip: definition.clip,
      style: { pointerEvents: 'none', ...style },
      labels: showLabel
        ? [
            {
              text: () => annotation.label,
              annotationLabel: annotation.type,
              annotationGap: gap,
              annotationPaddingX: label.padding[1],
              ...getTextStyle(annotation),
              position: 'top',
              textAlign: 'center',
              textBaseline: 'bottom',
              dx: 0,
              dy: -gap - label.padding[0],
              background: true,
              backgroundFill: label.background,
              backgroundFillOpacity: label.backgroundOpacity,
              backgroundStroke: label.border,
              backgroundStrokeOpacity: label.borderOpacity,
              backgroundLineWidth: 1,
              backgroundPadding: label.padding,
              backgroundRadius: label.radius,
              connectorStroke: style.stroke,
              connectorLineWidth: 1,
              connectorFill: 'none',
              ...(definition.label || {}),
            },
          ]
        : [],
    };
  }

  const getScene = () => chart.getContext().canvas!.document;
  const layouts: MeasureLayout[] = [];
  const tooltipItems: TooltipItem<T>[] = [];
  const dimPoints: (() => boolean)[] = [];
  const context: G2AnnotationContext<T> = {
    mini: binding.mini,
    deriveVisibleData: (compute) => {
      const initial = compute(mapping.data);
      let value = initial;
      updateDerived.push((rows) => {
        const unfiltered =
          rows.length === mapping.data.length && rows.every((row, i) => row === mapping.data[i]);
        value = unfiltered ? initial : compute(rows);
      });
      return () => value;
    },
    requestPointDimming: (active) => dimPoints.push(active),
    reserveLayout: (measure) => layouts.push(measure),
    appendTooltipItems: (items) => tooltipItems.push(...items),
    chart,
    viewOptions,
    chartType,
    locale,
    tooltip: binding.tooltip,
    defaults,
    sourceMarks: baseMarks,
    mapping,
    position,
    color: (selector) => {
      const index = sourceRows.findIndex((row) =>
        Object.entries(selector).every(([key, value]) => row[key as keyof T] === value),
      );
      return (
        sourceGeometry.find(
          (item) => item.data === sourceRows[index] || item.seriesIndex?.includes(index),
        )?.color ?? defaults.stroke
      );
    },
    onlyAxisFields,
    axisValue: (axis, value, center = true) => axisValue(scaleFor(axis), value, center),
    tryAxisValue: (axis, value, center, withinDomain) =>
      tryAxisValue(sourceScale?.[axis], value, center, withinDomain),
    axisInvert: (axis, value, tolerance) => {
      const scale = scaleFor(axis);
      const { type, domain } = scale.getOptions();
      if (type === 'band' || type === 'point' || type === 'ordinal')
        return domain.find(
          (category: unknown) => Math.abs(axisValue(scale, category) - value) <= tolerance,
        );
      return scale.invert(value);
    },
    bandWidth: (axis, value) => scaleFor(axis).getBandWidth?.(value) ?? 0,
    createMark,
    getTextStyle,
    paint,
    getSourceData: (element) =>
      element.__data__.seriesIndex
        ? element.__data__.seriesIndex.map((index) => sourceRows[index])
        : [element.__data__.data as T],
    isVisible: (data) =>
      visibleData.some((row) =>
        Object.entries(data).every(([key, value]) => Object.is(row[key as keyof T], value)),
      ),
    getCoordinate: () => coordinate,
    getGeometry: (row) => sourceGeometry.find((item) => item.data === row),
    getSeriesGeometry: () =>
      sourceGeometry.flatMap(({ points, seriesIndex, color }) =>
        seriesIndex
          ? [
              {
                points: source.type === 'area' ? points.slice(0, seriesIndex.length) : points,
                color,
              },
            ]
          : [],
      ),
    getScene,
    sampleLine: (points, coordinate, style = source.style) =>
      sampleLine(points, coordinate, style, library, getScene),
  };
  const result = renderAnnotations<T, 'g2'>('g2', annotations, context);
  if (dimPoints.length) {
    const active = () => dimPoints.some((check) => check());
    const dynamic = mapping.series && viewOptions.legend !== false;
    for (const mark of baseMarks) {
      if (mark.type === 'point' && (dynamic || active()))
        mark.style = themeObject.point.dimmedStyle(mark.style, dynamic ? active : undefined);
    }
  }
  // Apply extensions after annotations such as Pareto have formatted the base series.
  if (tooltipItems.length) {
    const mark = binding.tooltipMarkKey
      ? baseMarks.find(({ key }) => key === binding.tooltipMarkKey)
      : source;
    if (mark)
      mark.tooltip = { ...mark.tooltip, items: [...(mark.tooltip?.items ?? []), ...tooltipItems] };
  }
  if (layout) layout.extents = result.scaleExtents;
  else extendSourceScales(baseMarks, mapping, result.scaleExtents ?? []);
  const marks = result.marks ?? [];
  pointEffects?.bindSourcePoints();

  const layoutLabels: LabelTransform = (labels, view) => {
    if (chartType === 'line') {
      const labelLayer = labels[0]?.parentNode as Shape | undefined;
      labelLayer?.setAttribute('zIndex', lineLayers.label);
    }
    const height = plotHeight || view.coordinate.getSize()[1];
    const obstacles: LabelObstacles = { boxes: [], segments: [] };
    const cards: LabelCard[] = [];
    for (const label of labels) {
      if (!isLayoutLabel(label)) continue;
      resetLabel(label, plotWidth);
      if (label.getAttribute('annotationPath')) {
        // Reference labels stay beside their lines, independent of data obstacles.
        obstacles.boxes.push(placePathLabel(label, [plotWidth, height], obstacles.boxes));
      } else {
        cards.push({
          label,
          anchor: labelPosition(label),
          bracket: label.getAttribute('annotationBracket') as ConnectorShape | undefined,
        });
      }
    }
    if (!cards.length) return labels;

    const attached = cards.map(({ label }) => label);
    library['labelTransform.overlapDodgeY']({ padding: 4 })(attached, view);
    library['labelTransform.exceedAdjust']({ bounds: 'main' })(attached, view);
    const document = view.canvas.document;
    collectLabelObstacles(obstacles, labels, cards, document, chartType === 'pie');
    const placed = cards.map((card) =>
      placeLabelCard(card, [plotWidth + labelGutter, height], obstacles),
    );
    for (const card of placed) {
      drawLabelLeader(card, obstacles);
      const colors = card.label.getAttribute('annotationColors') as string[] | undefined;
      if (!colors?.length) continue;
      card.label.querySelector('.annotation-label-colors')?.remove();
      drawLabelColors(
        card.label,
        document,
        colors,
        measureLabel(card.label),
        defaults.labels.highlight.padding[1],
      );
    }
    return labels;
  };

  const updateAnnotations = (): LabelTransform => (labels, view) => {
    if (disposed) return labels;
    coordinate = view.coordinate;
    result.update?.();
    paint.update(context);
    pointEffects?.update();
    return layoutLabels(labels, view);
  };

  // Keep aggregate brackets and cards in the plot without compressing the source labels.
  const bracket = marks.some((mark) =>
    mark.labels?.some((label: Record<string, unknown>) => label.annotationBracket),
  );
  if (bracket) {
    if (chartType === 'pie') {
      viewOptions.coordinate = {
        ...viewOptions.coordinate,
        outerRadius: Math.min(Number(viewOptions.coordinate?.outerRadius ?? 1), 0.82),
      };
    } else if (chartType === 'bar') {
      // Physical padding keeps transposed axes aligned with their intervals.
      // Include the reserved gutter in label layout, outside the data coordinate.
      labelGutter = 120;
      viewOptions.paddingRight = Math.max(Number(viewOptions.paddingRight ?? 0), labelGutter);
      if (layout) layout.paddingRight = viewOptions.paddingRight;
    } else {
      viewOptions.insetTop = Math.max(Number(viewOptions.insetTop ?? 0), 54);
      if (layout) layout.insetTop = viewOptions.insetTop;
    }
  }
  // Always start from the static reservations, not the previous viewport's measurements.
  const { insetTop = 0, marginRight = 0 } = viewOptions;
  const measureView = (plot?: PlotSize) => {
    const space: LayoutSpace = { insetTop: Number(insetTop) };
    for (const measure of layouts) {
      const request = measure(plot);
      space.insetTop = Math.max(space.insetTop, request.insetTop);
      if (request.marginRight !== undefined)
        space.marginRight = Math.max(space.marginRight ?? Number(marginRight), request.marginRight);
    }
    return space;
  };
  // G2 resolves auto padding for axes and titles after the initial reservations.
  // Check the remaining plot only once per size so a released gutter stays released.
  let reservation: LayoutSpace | undefined;
  let correction: LayoutSpace | undefined;
  const setSpace = (space: LayoutSpace) => {
    for (const [key, value] of Object.entries(space)) chart.attr(key, value);
  };
  const resize = () => {
    correction = undefined;
    reservation = measureView();
    setSpace(reservation);
  };
  const reclaimSpace = () => {
    if (!correction) return;
    setSpace(correction);
    correction = undefined;
    chart.render();
  };
  if (layouts.length) {
    reservation = measureView();
    Object.assign(viewOptions, reservation);
    chart.on('beforechangesize', resize);
    chart.on('afterrender', reclaimSpace);
  }
  // G2's legend filter expects named transforms, so store chart-local state in its options.
  library['transform.annotationSource'] = annotationSource;
  source.transform = [...(source.transform ?? []), { type: 'annotationSource', capture }];
  source.children = (data: typeof sourceGeometry, scale: View['scale'], layout: View['layout']) => {
    sourceGeometry = data;
    sourceScale = scale;
    plotWidth = layout.innerWidth!;
    plotHeight = layout.innerHeight ?? 0;
    if (reservation && !disposed) {
      const next = measureView({
        width: plotWidth - (layout.insetLeft ?? 0) - (layout.insetRight ?? 0),
        height: plotHeight - (layout.insetTop ?? 0) - (layout.insetBottom ?? 0),
      });
      if (next.insetTop !== reservation.insetTop || next.marginRight !== reservation.marginRight)
        correction = next;
      reservation = undefined;
    }
    return [];
  };
  const apply = (domains: Domains) => {
    applySourceDomains(baseMarks, domains);
    replaceOptions(chart, {
      ...viewOptions,
      type: 'view',
      // Derived native series can opt into a legend even when their base chart has none.
      ...(viewOptions.legend === false && marks.some(({ legend }) => legend) && { legend: {} }),
      children: [...baseMarks, ...marks],
      labelTransform: [...(options.labelTransform ?? []), { type: updateAnnotations }],
    } as G2Spec);
  };
  if (layout) layout.apply = apply;
  else apply({});

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    chart.off('beforedestroy', cleanup);
    if (layouts.length) {
      chart.off('beforechangesize', resize);
      chart.off('afterrender', reclaimSpace);
    }
    paint.cleanup();
    result.cleanup?.();
    pointEffects?.destroy();
    replaceOptions(chart, options as G2Spec);
  };
  chart.on('beforedestroy', cleanup);
  return cleanup;
}

type RenderedPoint = Omit<PointEffect, 'sourceColor' | 'fallbackColor' | 'nativePoint'> & {
  anchor: Point;
  baseColor: string;
  reuseNative: boolean;
  owner: symbol;
};
type NativePoint = { anchor: Point; element: MarkElement };

const matchesLinePoint = (a: Point, b: Point) => sameAnchor(a, b, pixelTolerance);

function createPointEffects<T extends object>(context: G2AnnotationContext<T>) {
  const line = context.chartType === 'line';
  const owner = Symbol('point');
  const focused = new Map<PointEffect, { anchors: Point[]; dim: number }>();
  let coordinate: View['coordinate'];
  let pulse: ReturnType<typeof createPointPulse> | undefined;
  let haloLayer: NonNullable<MarkElement['parentNode']> | undefined;
  let disposed = false;

  function bindSourcePoints() {
    if (!line) return;
    const { x, y } = context.mapping;
    for (const mark of context.sourceMarks) {
      if (mark.type !== 'point') continue;
      const opacity = mark.style?.opacity;
      mark.style = {
        ...mark.style,
        opacity: (...args: [T, ...unknown[]]) => {
          const base = (typeof opacity === 'function' ? opacity(...args) : opacity) ?? 1;
          if (!focused.size) return base;
          const row = args[0];
          const px = context.tryAxisValue('x', row[x]);
          const py = context.tryAxisValue('y', row[y]);
          if (px === undefined || py === undefined) return base;
          const anchor = coordinate.map([px, py]) as Point;
          let dim = 1;
          let selected = false;
          for (const [effect, focus] of focused) {
            if (focus.anchors.some((point) => matchesLinePoint(point, anchor))) {
              if (typeof effect.nativePoint === 'object') {
                // Only replace the matching observation, not other series at the same coordinate.
                if (effect.nativePoint.has(row)) return 0;
              } else {
                if (effect.colorChannel === 'stroke') return 0;
                selected = true;
              }
            }
            dim = Math.min(dim, focus.dim);
          }
          return selected ? base : Number(base) * dim;
        },
      };
    }
  }

  function trackGeometry(effect: PointEffect, points: number[][][], current: View['coordinate']) {
    if (!line) return;
    coordinate = current;
    const anchors = points
      .map(pointCenter)
      .filter((point) =>
        current.invert(point).every((value) => value >= -1e-6 && value <= 1 + 1e-6),
      );
    if (anchors.length) {
      focused.set(effect, {
        anchors,
        dim: effect.dimOpacity ?? context.defaults.highlight.dimOpacity,
      });
    } else {
      focused.delete(effect);
    }
  }

  function decorate(element: Shape, points: number[][], effect: PointEffect, index: number) {
    const anchor = pointCenter(points);
    const { radius } = effect;
    element.setAttribute('annotationBounds', {
      x: anchor[0] - radius,
      y: anchor[1] - radius,
      width: radius * 2,
      height: radius * 2,
    });
    const { sourceColor, fallbackColor, nativePoint, ...style } = effect;
    const baseColor = solidColor(style.fill) ?? sourceColor?.(index) ?? fallbackColor;
    element.setAttribute('annotationPoint', {
      ...style,
      anchor,
      baseColor,
      reuseNative: nativePoint === 'reuse',
      owner,
    });
  }

  function update() {
    if (disposed) return;
    const scene = context.getScene();
    // G2 copies attributes onto retained shapes and keeps exit shapes mounted during transitions.
    const elements = (scene.querySelectorAll('.element') as MarkElement[]).filter(
      (element) => !element.__removed__,
    );
    const points = elements.flatMap((element) => {
      const point = element.getAttribute('annotationPoint') as RenderedPoint | undefined;
      return point?.owner === owner ? [{ element, point }] : [];
    });
    pulse?.clear();
    if (!points.length) return;
    const native = elements.flatMap((element) => {
      if (
        element.markType !== 'point' ||
        element.getAttribute('annotationKind') ||
        !element.isVisible()
      )
        return [];
      const { halfExtents } = element.getLocalBounds();
      if (!halfExtents[0] && !halfExtents[1]) return [];
      return [{ anchor: pointCenter(element.__data__.points), element }];
    });
    const series = line ? context.getSeriesGeometry() : [];
    for (const { element, point } of points) {
      const { anchor, size, baseColor: haloColor, pulse: animated, halo } = point;
      const { fill, stroke } = resolvePointColors(context, element, point, native, series);
      element.setAttribute('fill', fill);
      element.setAttribute('stroke', stroke);
      if (!halo) continue;
      const plot = line ? element.parentNode?.parentNode : undefined;
      if (plot && haloLayer?.parentNode !== plot) {
        haloLayer?.destroy();
        haloLayer = scene.createElement('g', {
          style: { pointerEvents: 'none', zIndex: lineLayers.halo },
        });
        plot.appendChild(haloLayer);
      }
      pulse ??= createPointPulse(scene, context.defaults.pulse, update);
      pulse.add(haloLayer ?? element.parentNode!, anchor, size, haloColor, animated);
    }
  }

  return {
    bindSourcePoints,
    trackGeometry,
    decorate,
    update,
    destroy() {
      disposed = true;
      pulse?.destroy();
      haloLayer?.destroy();
      focused.clear();
    },
  };
}

function resolvePointColors<T extends object>(
  context: G2AnnotationContext<T>,
  element: MarkElement,
  { anchor, baseColor, fill, outline, colorChannel, reuseNative, inheritStroke }: RenderedPoint,
  native: NativePoint[],
  series: ReturnType<G2AnnotationContext<T>['getSeriesGeometry']>,
) {
  const ink =
    context.paint.pointColorAt(anchor) ??
    (context.mini && !context.mapping.series ? context.defaults.stroke : undefined);
  if (ink && !reuseNative) {
    if (colorChannel === 'stroke' || fill !== undefined)
      return { fill: fill ?? 'transparent', stroke: inheritStroke ? ink : (outline ?? ink) };
    return { fill: ink, stroke: outline ?? context.defaults.pointStroke };
  }
  const line = context.chartType === 'line';
  if (
    !line &&
    (reuseNative || fill === undefined) &&
    native.some((point) => sameAnchor(point.anchor, anchor))
  )
    return { fill: 'transparent', stroke: 'transparent' };
  const pointColor = () =>
    line
      ? (matchSourceColor(context, element, anchor, native, series, colorChannel) ?? baseColor)
      : baseColor;
  if (colorChannel === 'stroke')
    return { fill: fill ?? 'transparent', stroke: outline ?? pointColor() };
  return { fill: fill ?? pointColor(), stroke: outline ?? context.defaults.pointStroke };
}

function matchSourceColor<T extends object>(
  context: G2AnnotationContext<T>,
  target: MarkElement,
  anchor: Point,
  native: NativePoint[],
  series: ReturnType<G2AnnotationContext<T>['getSeriesGeometry']>,
  channel: PointEffect['colorChannel'],
) {
  const selector = target.__data__.data as Partial<T> | undefined;
  const scoped =
    selector && context.mapping.series && Object.hasOwn(selector, context.mapping.series);
  const hits = native.filter((point) => matchesLinePoint(point.anchor, anchor));
  const match =
    hits.findLast(({ element }) => {
      const row = element.__data__.data as Record<string, unknown> | undefined;
      return selector && Object.entries(selector).every(([key, value]) => row?.[key] === value);
    }) ?? (scoped ? undefined : hits.at(-1));
  if (match) {
    const { element } = match;
    const color =
      solidColor(element.getAttribute(channel)) ??
      (channel === 'fill' ? solidColor(element.getAttribute('stroke')) : undefined);
    if (color) return color;
  }
  // Larger charts omit native point marks; keep the series color at an observed anchor.
  if (scoped) return context.color(selector);
  return series.findLast(({ points }) => points.some((point) => matchesLinePoint(point, anchor)))
    ?.color;
}

function solidColor(paint: unknown) {
  return typeof paint === 'string' && paint !== 'none' && paint !== 'transparent'
    ? paint
    : undefined;
}

type LabelObstacles = { boxes: Box[]; segments: Segment[] };
type LabelCard = { label: LayoutLabel; anchor: Point; bracket?: ConnectorShape };
type PlacedCard = LabelCard & { box: Box };

function isLayoutLabel(label: LayoutLabel) {
  // Legend updates can leave labels without measurable children.
  return (
    label.getAttribute('annotationLabel') &&
    !label.getAttribute('annotationInside') &&
    label.style.visibility !== 'hidden' &&
    label.getElementById('background')
  );
}

function labelPosition(label: LayoutLabel): Point {
  return [Number(label.style.x), Number(label.style.y)];
}

function localBox(element: Pick<Shape, 'getLocalBounds'>): Box {
  const { min, max } = element.getLocalBounds();
  return { x: min[0], y: min[1], width: max[0] - min[0], height: max[1] - min[1] };
}

function measureLabel(label: LayoutLabel): Box {
  return localBox(label.getElementById('background')!);
}

function resetLabel(label: LayoutLabel, plotWidth: number) {
  // G2 reuses labels; discard the previous leader before measuring the next layout.
  const anchor = label.getAttribute('annotationAnchor') as Point | undefined;
  if (anchor) label.attr({ x: anchor[0], y: anchor[1] });
  const [x, y] = labelPosition(label);
  label.attr({ x0: x, y0: y, connector: false, connectorPoints: [] });
  const connector = label.getElementById('connector');
  if (connector) connector.style.lineWidth = 0;
  if (!label.getAttribute('annotationPreferSide')) return;

  const { width } = measureLabel(label);
  const gap = Number(label.getAttribute('annotationGap'));
  const right = x + gap + width <= plotWidth;
  const left = x - gap - width >= 0;
  if (!right && !left) return;
  label.attr({
    textAlign: right ? 'left' : 'right',
    dx: (right ? 1 : -1) * (gap + Number(label.getAttribute('annotationPaddingX'))),
  });
}

function collectLabelObstacles(
  { boxes, segments }: LabelObstacles,
  labels: LayoutLabel[],
  cards: LabelCard[],
  document: Scene,
  ignoreSourceMarks: boolean,
) {
  for (const element of document.querySelectorAll('.element') as MarkElement[]) {
    if (element.getAttribute('annotationIgnoreObstacle') || element.__removed__) continue;
    const kind = element.getAttribute('annotationKind');
    // Radial callouts use the hole and can connect through sectors.
    if (ignoreSourceMarks && !kind) continue;
    const guides = element.getAttribute('annotationSegments') as Segment[] | undefined;
    if (guides) {
      segments.push(...guides);
      continue;
    }
    if (!kind && element.markType === 'line') {
      // The rendered path captures both the native curve and its separate subpaths at gaps.
      const commands = element.parsedStyle.d?.absolutePath as PathCommand[] | undefined;
      const paths = commands && flattenLinePath(commands);
      if (paths) {
        appendPathSegments(segments, paths);
        continue;
      }
    }
    boxes.push((element.getAttribute('annotationBounds') as Box | undefined) ?? localBox(element));
  }
  // Data labels are fixed obstacles. Standalone annotation text is a mark, handled above.
  for (const label of labels) {
    if (label.getAttribute('annotationLabel') || label.style.visibility === 'hidden') continue;
    const background = label.getElementById('background');
    if (!background) continue;
    const box = localBox(background);
    const [x, y] = labelPosition(label);
    boxes.push({ ...box, x: box.x + x, y: box.y + y });
  }
  for (const { bracket } of cards) appendPathSegments(segments, bracket?.paths ?? []);
}

function appendPathSegments(segments: Segment[], paths: Point[][]) {
  for (const path of paths)
    for (let i = 1; i < path.length; i++) segments.push([path[i - 1], path[i]]);
}

function placeLabelCard(
  { label, anchor: sourceAnchor, bracket }: LabelCard,
  view: Point,
  { boxes, segments }: LabelObstacles,
): PlacedCard {
  const anchor = bracket?.anchor ?? sourceAnchor;
  const bounds = measureLabel(label);
  const { width, height } = bounds;
  const gap = Number(label.getAttribute('annotationGap'));
  const [x, y] = labelPosition(label);
  let preferred: Point;
  if (bracket?.labelAnchor) {
    preferred = [bracket.labelAnchor[0] - width / 2, bracket.labelAnchor[1] - height / 2];
  } else if (bracket) {
    preferred = [
      anchor[0] - width / 2 + bracket.direction[0] * (width / 2 + gap),
      anchor[1] - height / 2 + bracket.direction[1] * (height / 2 + gap),
    ];
  } else if (label.getAttribute('annotationRadial')) {
    preferred = [anchor[0] - width / 2, anchor[1] - height / 2];
  } else {
    preferred = [x + bounds.x, y + bounds.y];
  }
  const box = placeLabel(anchor, [width, height], view, gap, boxes, segments, preferred);
  label.attr({ x: box.x - bounds.x, y: box.y - bounds.y });
  boxes.push(box);
  return { label, anchor, box, bracket };
}

function drawLabelLeader(
  { label, anchor, box, bracket }: PlacedCard,
  { boxes, segments }: LabelObstacles,
) {
  const sources = (label.getAttribute('annotationAnchors') as Point[] | undefined) ?? [anchor];
  const routes = label.getAttribute('annotationNote')
    ? []
    : (bracket ? [bracket.anchor] : sources)
        .map((point) => routeLeader(point, box, boxes, segments))
        .filter((route) => route.length);
  const [x, y] = labelPosition(label);
  const relative = [...(bracket?.paths ?? []), ...routes].flatMap((route) =>
    route.map(([px, py], i) => [i ? 'L' : 'M', px - x, py - y]),
  );
  const edge = relative.at(-1)?.slice(-2) ?? [0, 0];
  label.attr({
    x0: anchor[0],
    y0: anchor[1],
    connector: relative.length > 0,
    connectorPoints: [edge, [...edge]],
  });
  // Keep G2's connector shape but use the route chosen against the obstacles.
  label.getElementById('connector')?.setAttribute('d', relative);
  appendPathSegments(segments, routes);
}

function sampleLine(
  points: Point[],
  coordinate: View['coordinate'],
  style: MarkOptions['style'],
  library: NonNullable<G2Context['library']>,
  getScene: () => Scene,
): Point[][] {
  const type = style?.shape;
  if (type !== 'smooth' && type !== 'hv' && type !== 'vh' && type !== 'hvh') {
    const paths: Point[][] = [];
    let active: Point[] | undefined;
    for (const point of points) {
      if (!point.every(Number.isFinite)) {
        if (!style?.connect) active = undefined;
        continue;
      }
      if (!active) paths.push((active = []));
      active.push(point);
    }
    return paths;
  }

  const line = library['mark.line'] as MarkComponent;
  const shape = line.props!.shape![type];
  const element = shape({ connect: style?.connect }, {
    document: getScene(),
    coordinate,
  } as NonNullable<Parameters<ShapeComponent>[1]>)(points, {}, { color: 'none', lineWidth: 0 });
  try {
    // Detached G2 shapes carry the original D3 commands, before G parses the style.
    const path = element.getAttribute('d');
    if (typeof path !== 'string') return [];
    const commands = Array.from(
      path.matchAll(/([MLCZ])([^MLCZ]*)/g),
      ([, command, values]): PathCommand => [
        command,
        ...(values.match(/[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g) ?? []).map(Number),
      ],
    );
    return flattenLinePath(commands) ?? [];
  } finally {
    element.destroy();
  }
}

type PathCommand = [string, ...number[]];

function flattenLinePath(commands: PathCommand[]): Point[][] | undefined {
  const paths: Point[][] = [];
  let path: Point[] | undefined;
  for (const [command, ...coords] of commands) {
    if (!coords.every(Number.isFinite)) return undefined;
    const [x, y, x2, y2, x3, y3] = coords;
    if (command === 'M') {
      paths.push((path = [[x, y]]));
    } else if (!path) {
      return undefined;
    } else if (command === 'L') {
      path.push([x, y]);
    } else if (command === 'C') {
      flattenCubic(path.at(-1)!, [x, y], [x2, y2], [x3, y3], path);
    } else if (command === 'Z') {
      if (path.length > 1) path.push(path[0]);
    } else {
      return undefined;
    }
  }
  return paths;
}

/** Subdivide in screen pixels so marker and fill errors remain below a visible pixel. */
function flattenCubic(a: Point, b: Point, c: Point, d: Point, points: Point[], depth = 0) {
  const length = Math.hypot(d[0] - a[0], d[1] - a[1]);
  const distance = (p: Point) =>
    length
      ? Math.abs((d[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (d[1] - a[1])) / length
      : Math.hypot(p[0] - a[0], p[1] - a[1]);
  if (depth >= 16 || Math.max(distance(b), distance(c)) <= 0.1) {
    points.push(d);
    return;
  }
  const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ab = middle(a, b),
    bc = middle(b, c),
    cd = middle(c, d);
  const abc = middle(ab, bc),
    bcd = middle(bc, cd),
    center = middle(abc, bcd);
  flattenCubic(a, ab, abc, center, points, depth + 1);
  flattenCubic(center, bcd, cd, d, points, depth + 1);
}

/** Reference text stays beside the visible line endpoint. */
function placePathLabel(label: LayoutLabel, view: Point, boxes: Box[]): Box {
  const points = label.getAttribute('annotationPath') as Point[];
  const [first, last = first] = points;
  const horizontal = Math.abs(last[0] - first[0]) >= Math.abs(last[1] - first[1]);
  let anchor = last;
  if (horizontal && first[0] > last[0]) anchor = first;
  if (!horizontal && first[1] < last[1]) anchor = first;
  const bounds = measureLabel(label);
  const size: Point = [bounds.width, bounds.height];
  const gap = Math.min(Number(label.getAttribute('annotationGap')), 6);
  const preferred: Point = horizontal
    ? [anchor[0] - size[0] - gap, anchor[1] - size[1] - gap]
    : [anchor[0] + gap, anchor[1] + gap];
  const box = placeLabel(anchor, size, view, gap, boxes, [], preferred);
  label.attr({ x: box.x - bounds.x, y: box.y - bounds.y });
  return box;
}
