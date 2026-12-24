import {
  type Chart,
  type MarkComponent,
  type ShapeComponent,
  type SingleMark,
  type Theme,
} from '@antv/g2';
import { bindAnnotations, withAnnotationDefaults } from '../../annotation';
import type { RendererAnnotation } from '../../annotation/registry';
import { getThemeObject } from '../../theme/g2';
import type {
  CompactConfig,
  DataLabelConfig,
  ThemeStyle,
  TooltipConfig,
  VisualizationOptions,
  VisualizationTheme,
  WithFields,
} from '../../types';
import {
  createChart,
  getAxis,
  getBulletMetricNames,
  getChartTitle,
  getInteraction,
  getLabels,
  getLegend,
  getState,
  getTooltip,
} from '../../util';

const hoverKey = 'bullet-hover';

export type BulletDataItem = {
  category: string;
  /** Drawn from zero. The first measure is emphasized and labeled. */
  measures?: readonly number[];
  targets?: readonly number[];
  /** Continuous band thresholds. A positive first threshold starts at zero. */
  ranges?: readonly number[];
};

export type BulletConfig = {
  type?: 'bullet';
  data: readonly WithFields<BulletDataItem>[];
  /** Categories read down the page by default. */
  orientation?: 'horizontal' | 'vertical';
  compact?: CompactConfig;
  /** Show series keys, hidden by default in compact mode. */
  legend?: boolean;
  measureName?: string;
  targetName?: string;
  annotations?: RendererAnnotation<BulletDataItem, 'g2', 'bullet'>[];
  label?: DataLabelConfig;
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
};

export interface BulletInstance {
  render: (config: BulletConfig) => void;
  destroy: () => void;
}

export const Bullet = ({
  container,
  width,
  height,
  theme,
  locale,
}: VisualizationOptions): BulletInstance => {
  let chart: Chart | undefined;
  let cleanupAnnotations: (() => void) | undefined;

  const destroy = () => {
    cleanupAnnotations?.();
    cleanupAnnotations = undefined;
    chart?.destroy();
    chart = undefined;
  };

  const render = (config: BulletConfig) => {
    destroy();
    chart = createChart({ container, width, height });
    const transposed = config.orientation !== 'vertical';
    const compact = !!config.compact;
    const labels = typeof config.compact === 'object' && config.compact.axisLabels;
    const legend = config.legend ?? !compact;
    const thickness = compact ? 9 : 14;
    const { rows, measures, targets, ranges, values, measureNames, targetSeries } =
      prepareBulletRows(config, locale);
    const appearance = getThemeObject('bullet', config.theme ?? theme, config.style);
    const { theme: rendererTheme } = appearance;
    const categories = rows.map(({ category }) => category);
    const cartesian = getAxis(
      {
        container,
        chartWidth: width,
        chartHeight: height,
        chart: { type: 'bullet', transposed, values },
        xValues: categories,
        axisXTitle: config.axisXTitle,
        axisYTitle: config.axisYTitle,
        axisYFormat: config.axisYFormat,
        locale,
      },
      rendererTheme,
    );

    const ink =
      typeof rendererTheme.label?.fill === 'string' ? rendererTheme.label.fill : '#1F2937';
    const shape = transposed ? 'line' : 'hyphen';
    const colors = rendererTheme.category10 as string[];
    const hasMeasureLegend =
      measures.some(({ order }) => order > 0) || (measures.length > 0 && targets.length > 0);
    const { fill: actualFill, ...intervalStyle } = appearance.mark.interval;
    const { stroke = ink, size, ...pointStyle } = appearance.mark.point;
    const targetSize = Math.max(compact ? 6.5 : 11, Number.isFinite(size) ? size : 0);
    // Point outlines often match the background, but here the stroke is the entire tick.
    const targetStroke = stroke === rendererTheme.view!.viewFill ? ink : stroke;
    const inactive = { animate: false, tooltip: false };
    const fixedSpan = {
      type: 'interval',
      encode: { x: 'category', y: 0, y1: 1 },
      scale: { y: { type: 'identity', independent: true } },
      axis: { y: false },
    };
    const track = {
      ...fixedSpan,
      ...inactive,
      data: rows.filter(
        ({ source }) =>
          source.ranges === undefined || (Array.isArray(source.ranges) && !source.ranges.length),
      ),
      style: {
        fill: compact ? (actualFill ?? colors[0]) : ink,
        fillOpacity: 0.09,
        maxWidth: compact ? thickness : 26,
        radius: compact ? (intervalStyle.radius ?? thickness / 2) : 1,
        stroke: 'none',
        pointerEvents: 'none',
      },
      zIndex: -2,
    };
    const bands = {
      ...inactive,
      type: 'interval',
      data: ranges,
      encode: { x: 'category', y: 'to', y1: 'from' },
      style: {
        fill: ink,
        fillOpacity: (row: (typeof ranges)[number]) => 0.27 - 0.17 * row.rank,
        maxWidth: 26,
        radius: 0,
        stroke: 'none',
        pointerEvents: 'none',
      },
      zIndex: -2,
    };
    const actuals = {
      ...inactive,
      type: measureInterval(chart, measures, rendererTheme, thickness),
      data: measures,
      encode: { x: 'category', y: 'value', color: 'name' },
      scale: {
        color: {
          domain: measureNames,
          range: actualFill ? measureNames.map(() => actualFill) : colors,
        },
      },
      legend: getLegend({ visible: legend && hasMeasureLegend, type: 'bullet-measure' }),
      labels: getLabels(rendererTheme, {
        type: 'bullet',
        transposed,
        label: config.label ?? (compact ? false : undefined),
        locale,
        hasExplicitLabelFill: appearance.hasExplicitLabelFill,
      }),
      style: {
        radius: compact ? thickness / 2 : 1,
        ...intervalStyle,
        pointerEvents: 'none',
      },
    };
    const targetColor = (order: number) =>
      order === 0 ? targetStroke : colors[(measureNames.length + order - 1) % colors.length];
    const ticks = {
      ...inactive,
      type: 'point',
      data: targets,
      encode: { x: 'category', y: 'value', size: targetSize, color: 'reference' },
      scale: {
        color: {
          key: 'bullet-target',
          domain: targetSeries.map(([, name]) => name),
          range: targetSeries.map(([order]) => targetColor(order)),
        },
      },
      legend: getLegend({ visible: legend, type: 'bullet-target', shape }),
      style: {
        ...(compact && { lineCap: 'round' }),
        lineWidth: 2,
        ...pointStyle,
        shape,
        pointerEvents: 'none',
      },
      zIndex: 1,
    };
    // Keep the separator independent of the target color scale and legend.
    const separator = {
      ...ticks,
      encode: { x: 'category', y: 'value', size: targetSize },
      scale: {},
      legend: false,
      style: {
        ...ticks.style,
        stroke: rendererTheme.view!.viewFill,
        lineWidth: Number(ticks.style.lineWidth) + 2,
      },
    };

    // Capture one hover band per row without adding synthetic values to the metric scale.
    const hover = {
      key: hoverKey,
      ...fixedSpan,
      data: rows,
      animate: false,
      zIndex: 2,
      style: { fill: 'transparent', stroke: 'none', pointerEvents: 'all' },
      state: getState({ type: 'bullet', ink }),
      tooltip: getTooltip({
        type: 'bullet',
        tooltip: config.tooltip,
        locale,
        rows,
        measureColor: (name) => actualFill ?? colors[measureNames.indexOf(name) % colors.length],
        targetColor,
        ink,
      }),
    };
    chart.options({
      type: 'view',
      title: getChartTitle(compact ? undefined : config.title, config.subtitle),
      ...(transposed ? { coordinate: { transform: [{ type: 'transpose' }] } } : {}),
      scale: {
        x: {
          type: 'band',
          domain: categories,
          ...(compact && { paddingInner: 0, paddingOuter: 0 }),
        },
        y: { type: 'linear', ...cartesian.valueScale, ...(compact && { nice: false }) },
      },
      axis: !compact
        ? cartesian.axis
        : labels
          ? {
              x: { ...cartesian.axis.x, title: false, grid: false, labelSpacing: 10 },
              y: false,
            }
          : false,
      ...(compact && {
        margin: 0,
        animate: false,
        paddingLeft: labels && transposed ? 'auto' : 2,
        paddingRight: 2,
        paddingTop: legend ? 'auto' : 2,
        paddingBottom: labels && !transposed ? 'auto' : 2,
      }),
      interaction: getInteraction({ type: 'bullet' }),
      theme: rendererTheme,
      children: [
        track,
        bands,
        ...cartesian.referenceMarks,
        actuals,
        ...(targets.length ? [separator, ticks] : []),
        hover,
      ],
    } as Parameters<Chart['options']>[0]);
    cleanupAnnotations = bindAnnotations({
      renderer: 'g2',
      chartType: 'bullet',
      locale,
      compact,
      tooltipMarkKey: hoverKey,
      chart,
      annotations: config.annotations,
      mapping: { x: 'category', y: 'measures', data: rows.map(({ source }) => source) },
      themeObject: appearance,
    });
    chart.render();
  };
  return { render: withAnnotationDefaults('bullet', render), destroy };
};

type Metric = { value: number; name: string; order: number };
type Range = { from: number; to: number; name: string; rank: number };
type PreparedRow = {
  source: BulletDataItem;
  category: string;
  measures: Metric[];
  targets: Metric[];
  ranges: Range[];
};

function prepareBulletRows({ data = [], measureName, targetName }: BulletConfig, locale?: string) {
  const names = getBulletMetricNames(locale);
  const candidates = new Map<string, PreparedRow | undefined>();
  for (const source of data) {
    if (typeof source?.category !== 'string') continue;
    const { category } = source;
    const measures = metricList(source.measures, measureName ?? names.actual);
    const targets = metricList(source.targets, targetName ?? names.target);
    const ranges = rangeList(source.ranges, names.range);
    if (!measures.length && !targets.length && !ranges.length) continue;
    // A second usable row makes the category ambiguous; later rows cannot resolve it.
    candidates.set(
      category,
      candidates.has(category) ? undefined : { source, category, measures, targets, ranges },
    );
  }
  const rows = [...candidates.values()].filter((row): row is PreparedRow => row !== undefined);
  const measures = rows.flatMap(({ category, measures }) => {
    const last = measures.at(-1);
    return last
      ? [...measures].reverse().map((item) => ({ category, count: last.order + 1, ...item }))
      : [];
  });
  const targets = rows.flatMap(({ category, targets }) =>
    targets.map((item) => ({ category, ...item, reference: item.name })),
  );
  const ranges = rows.flatMap(({ category, ranges }) =>
    ranges.map((item) => ({ category, ...item })),
  );
  const values = [
    ...measures.map(({ value }) => value),
    ...targets.map(({ value }) => value),
    ...ranges.flatMap(({ from, to }) => [from, to]),
  ];
  const measureNames = series(measures).map(([, name]) => name);
  return { rows, measures, targets, ranges, values, measureNames, targetSeries: series(targets) };
}

function metricList(items: readonly number[] | undefined, label: string): Metric[] {
  const metrics: Metric[] = [];
  if (Array.isArray(items))
    items.forEach((value, order) => {
      if (Number.isFinite(value))
        metrics.push({ value, order, name: order ? `${label} ${order + 1}` : label });
    });
  return metrics;
}

function rangeList(thresholds: readonly number[] | undefined, name: string): Range[] {
  if (!Array.isArray(thresholds) || !thresholds.length) return [];
  let previous = -Infinity;
  for (const value of thresholds) {
    if (!Number.isFinite(value) || value <= previous) return [];
    previous = value;
  }
  const bounds = thresholds[0] > 0 ? [0, ...thresholds] : thresholds;
  return bounds.slice(1).map((to, i) => ({
    from: bounds[i],
    to,
    name: `${name} ${i + 1}`,
    rank: i / Math.max(1, bounds.length - 2),
  }));
}

function series(metrics: Metric[]) {
  const names = new Map(metrics.map(({ order, name }) => [order, name]));
  return [...names].sort(([a], [b]) => a - b);
}

/** Fit nested measures to the actual G2 band; equal width caps hide the shorter measure. */
function measureInterval(
  chart: Chart,
  measures: readonly { order: number; count: number }[],
  theme: Theme,
  baseWidth: number,
) {
  const interval = chart.getContext().library!['mark.interval'] as MarkComponent;
  const mark: MarkComponent = (options) => {
    const draw = interval(options) as SingleMark;
    return (index, scale, value, coordinate) => {
      const band = scale.x as {
        invert(value: number): unknown;
        getBandWidth(value: unknown): number;
      };
      const [x0, y0] = coordinate.map([0, 0]);
      const [x1, y1] = coordinate.map([1, 0]);
      const span = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
      const nativeWidth = coordinate.getSize()[0];
      const size = value.x.map((x, i) => {
        const available = band.getBandWidth(band.invert(Number(x))) * span;
        const { order, count } = measures[i];
        const maxWidth = Math.min(23, baseWidth + 5 * (count - 1));
        const fraction = count > 1 ? order / (count - 1) : 0;
        const thickness =
          (baseWidth + (maxWidth - baseWidth) * fraction) *
          Math.min(1, (0.88 * available) / maxWidth);
        // G2 normalizes size by canvas width, even after transpose.
        return (thickness * nativeWidth) / span;
      });
      return draw(index, scale, { ...value, size }, coordinate);
    };
  };
  // G2 resolves theme defaults by string mark name, so pass the native defaults explicitly.
  const props = interval.props!;
  const shapes = Object.entries(props.shape ?? {}).map(([name, shape]) => {
    const themed: ShapeComponent = (options, context) => {
      const draw = shape(options, context);
      const defaults = theme.interval?.[name] ?? theme.interval?.[props.defaultShape!];
      return (points, value, _theme, point2d) =>
        draw(points, value, { color: theme.color, ...defaults }, point2d);
    };
    themed.props = shape.props;
    return [name, themed];
  });
  mark.props = { ...props, shape: Object.fromEntries(shapes) };
  return mark;
}
