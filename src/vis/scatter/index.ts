import { Chart } from '@antv/g2';
import { bindAnnotations } from '../../annotation';
import type { RendererAnnotation } from '../../annotation/registry';
import { parseKeyValue } from '../../syntax/parser';
import { getThemeObject } from '../../theme/g2';
import type {
  DataLabelConfig,
  ThemeStyle,
  TooltipConfig,
  VisualizationOptions,
  VisualizationTheme,
  WithFields,
} from '../../types';
import {
  CHART_STYLE_DEFAULTS,
  getAxis,
  getChartAnimation,
  getColorLegend,
  getLabels,
  getPointHighlightState,
} from '../../util';
import { panelColor, renderChart, type PanelContext } from '../../util/component/panel';
import { getTooltipFormatter } from '../../util/number-format';

/**
 * ScatterDataItem is the type for each data item in the scatter chart.
 */
export type ScatterDataItem<Y extends number | string = number> = {
  x: number;
  y: Y;
  group?: string;
  /** Optional positive observation value (e.g. population) for point area, not a pixel radius. */
  size?: number;
  /** Optional point label. An empty string hides this point's label. */
  label?: string | number;
};

type ScatterDatum = ScatterDataItem | ScatterDataItem<string>;
type AnnotationRow = ScatterDataItem<number | string> & Record<string, unknown>;

// Require a coordinate policy whenever the registry enables another scatter annotation.
const axisPolicy = {
  sideColumns: 'category',
  dumbbell: 'category',
  centroid: 'numeric',
  quadrant: 'numeric',
  minY: 'numeric',
  maxY: 'numeric',
  thresholdY: 'numeric',
  thresholdHighlight: 'numeric',
  rangeInside: 'numeric',
  rangeOutside: 'numeric',
  topN: 'numeric',
  bottomN: 'numeric',
  outlier: 'numeric',
  contribution: 'numeric',
  mean: 'inferX',
  median: 'inferX',
  quantile: 'inferX',
  target: 'inferX',
  path: 'both',
  range: 'both',
  connector: 'both',
  point: 'both',
  text: 'both',
  highlight: 'both',
  thresholdX: 'both',
  rangeX: 'both',
  rangeY: 'both',
  minX: 'both',
  maxX: 'both',
  first: 'both',
  last: 'both',
  group: 'both',
} as const satisfies Record<
  RendererAnnotation<AnnotationRow, 'g2', 'scatter'>['type'],
  'category' | 'numeric' | 'inferX' | 'both'
>;
type Policy = typeof axisPolicy;
type ForAxis<P extends Policy[keyof Policy]> = {
  [K in keyof Policy]: Policy[K] extends P ? K : never;
}[keyof Policy];
type CategoryAnnotations<A> =
  | Extract<A, { type: ForAxis<'both' | 'category'> }>
  | (Extract<A, { type: Exclude<ForAxis<'inferX'>, 'target'> }> & { axis?: 'x' })
  | (Extract<A, { type: 'target' }> & { axis?: 'x'; target: number });
type ScatterAnnotation<T extends ScatterDatum> =
  T extends ScatterDataItem<string>
    ? CategoryAnnotations<RendererAnnotation<T, 'g2', 'scatter'>>
    : Exclude<RendererAnnotation<T, 'g2', 'scatter'>, { type: ForAxis<'category'> }>;

/**
 * ScatterConfig defines the configuration for rendering the scatter chart.
 */
export interface ScatterConfig<T extends ScatterDatum = WithFields<ScatterDataItem>> {
  type?: 'scatter';
  data: WithFields<T>[];
  annotations?: ScatterAnnotation<T>[];
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  axisXFormat?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
  label?: DataLabelConfig;
}

/**
 * ScatterInstance represents a scatter chart instance with render and destroy methods.
 */
export interface ScatterInstance {
  render: <T extends ScatterDatum>(config: ScatterConfig<T>) => void;
  destroy: () => void;
}

/**
 * Scatter chart component using G2 5.0.
 *
 * @example
 * ```ts
 * const scatter = Scatter({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 * });
 *
 * scatter.render({
 *   type: 'scatter',
 *   data: [
 *     { x: 10, y: 15 },
 *     { x: 20, y: 25 },
 *     { x: 30, y: 35 },
 *     { x: 40, y: 45 },
 *   ],
 * });
 *
 * scatter.destroy();
 * ```
 */
export const Scatter = (options: VisualizationOptions): ScatterInstance => createScatter(options);

export function createScatter(options: VisualizationOptions, panel?: PanelContext) {
  const { container, width, height, locale, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;
  let hasRendered = false;
  let cleanupAnnotations: (() => void) | undefined;

  /**
   * Render the scatter chart with the given configuration.
   */
  const render = <T extends ScatterDatum>(config: ScatterConfig<T>, syntax?: string): void => {
    const {
      data: rows = [],
      theme = chartTheme,
      title,
      subtitle,
      axisXTitle,
      axisYTitle,
      label,
      annotations: requestedAnnotations,
      style: localStyle = {},
    } = config;

    const data = syntax && hasPendingPoint(rows, syntax) ? rows.slice(0, -1) : rows;
    const category = hasScatterCategories(data);
    const annotations = resolveScatterAnnotations<AnnotationRow>(requestedAnnotations, category);

    // Clean up previous chart if exists
    if (chart) {
      cleanupAnnotations?.();
      chart.destroy();
    }

    const hasGroupField = category
      ? data.some(({ group }) => group !== undefined)
      : data[0]?.group !== undefined;
    const appearance = getThemeObject('scatter', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const { size: pointSize = CHART_STYLE_DEFAULTS.scatterPointSize, ...pointOverrides } =
      appearance.mark.point;
    const pointMark = {
      shape: 'point',
      lineWidth: CHART_STYLE_DEFAULTS.pointLineWidth,
      fillOpacity: 0.88,
      stroke: rendererTheme.view!.viewFill as string,
      ...pointOverrides,
    };
    const colors = rendererTheme.category10 as string[];

    // Create chart
    chart = new Chart({
      container,
      width,
      height,
      autoFit: true,
    });

    const hidePoints = pointSize === 0;
    const size = hidePoints
      ? undefined
      : resolvePointSize(panel?.sizeExtent ?? getPointSizeExtent(data), pointSize);
    const encode = {
      x: 'x',
      y: 'y',
      ...(hasGroupField ? { color: 'group' } : {}),
      size: size ?? pointSize,
    };
    const scale = {
      y: category ? { type: 'band', range: [0, 1] } : (panel?.y ?? { nice: true }),
      x: panel?.x ?? { nice: true },
      ...(hasGroupField ? { color: panelColor(data, colors, panel) } : {}),
      ...(typeof size === 'function' ? { size: { type: 'identity' } } : {}),
    };
    const legend = getColorLegend(hasGroupField && !panel?.groups);
    const valueFormatter = getTooltipFormatter(config.tooltip, locale);

    const chartOptions: any = {
      animate: category ? false : getChartAnimation(hasRendered, 'fadeIn'),
      type: 'point',
      data,
      title: title ? { title, subtitle } : '',
      ...(panel ? { paddingLeft: 62, paddingRight: 8, paddingBottom: 52, paddingTop: 12 } : {}),
      encode,
      legend: legend && scale.size ? { ...legend, size: false } : legend,
      scale,
      axis: getAxis(
        {
          container,
          chartWidth: width,
          chartHeight: height,
          axisXTitle,
          axisYTitle,
          axisXFormat: config.axisXFormat,
          axisYFormat: config.axisYFormat,
          locale,
          chart: {
            type: 'scatter',
            categories: category ? data.map(({ y }) => String(y)) : undefined,
          },
        },
        rendererTheme,
      ).axis,
      labels: getLabels(rendererTheme, {
        type: 'scatter',
        locale,
        label,
        buildText: (format) => (row: ScatterDatum) => {
          const value = row.label ?? (category ? row.x : row.y);
          return typeof value === 'string' ? value : format(value);
        },
        style: {
          position: 'top',
          textAlign: 'center',
          textBaseline: 'bottom',
          style: { transform: 'translate(0px, -3px)' },
        },
      }),
      style: {
        ...pointMark,
        ...(!hasGroupField ? { fill: colors[0] } : {}),
        // G2 falls back to its default radius when the encoded radius is zero.
        ...(hidePoints ? { visibility: 'hidden', pointerEvents: 'none' } : {}),
      },
      // A same-color stroke enlarges the rendered path without changing its transform or
      // hit area, so repeated pointer events cannot accumulate scale.
      state: getPointHighlightState(),
      tooltip: {
        title: category ? (d: ScatterDatum) => d.y : (d: ScatterDatum) => d?.group || false,
        items: category
          ? [
              (d: ScatterDatum) => ({
                name: d.group ?? axisXTitle ?? 'x',
                value: valueFormatter(d.x),
              }),
            ]
          : [
              { channel: 'x', name: axisXTitle ?? 'x', valueFormatter },
              { channel: 'y', name: axisYTitle ?? 'y', valueFormatter },
            ],
      },
      interaction: {
        tooltip: true,
        elementHighlight: { delay: CHART_STYLE_DEFAULTS.interactionDelay },
      },

      theme: rendererTheme,
    };

    chart.options(chartOptions);
    cleanupAnnotations = bindAnnotations<AnnotationRow>({
      renderer: 'g2',
      chartType: 'scatter',
      locale,
      layout: panel?.layout,
      chart,
      annotations,
      mapping: { x: 'x', y: 'y', series: hasGroupField ? 'group' : undefined, data },
      themeObject: appearance,
    });
    renderChart(chart, panel);
    hasRendered = true;
  };

  /**
   * Destroy the chart instance and clean up resources.
   */
  const destroy = (): void => {
    cleanupAnnotations?.();
    cleanupAnnotations = undefined;
    if (chart) {
      chart.destroy();
      chart = null;
    }
    hasRendered = false;
  };

  return {
    render,
    destroy,
    fit: () => chart?.forceFit(),
  };
}

/** Defer only the last observation while its coordinates are still arriving. */
function hasPendingPoint(rows: ScatterDatum[], syntax: string) {
  const last = rows.at(-1);
  if (last === undefined) return false;
  const end = syntax.trimEnd();
  // Only the active data section can contain an unfinished observation.
  const lines = end.split('\n');
  const section = lines.findLast((line) => /^[^\s-]/.test(line));
  if (section?.trimEnd() !== 'data') return false;
  const line = lines.at(-1)!.trim();
  // A bare field name such as `- x` is parsed as a scalar until its value arrives.
  if (typeof last !== 'object') return line.startsWith('-') && line.slice(1).trim() === last;
  if (!Object.hasOwn(last, 'x') || !Object.hasOwn(last, 'y')) return true;

  const token = parseKeyValue(line);
  if (token?.key !== 'x' && token?.key !== 'y') return false;
  const { key, value } = token;
  if (syntax.slice(end.length).includes('\n')) return false;
  if (!value) return true;
  // An unquoted category such as 2025Q1 initially parses as a number.
  if (key === 'y' && typeof rows[0].y === 'string' && typeof last.y !== 'string') return true;
  // Completed numbers and quoted strings have already been decoded by parse().
  if (last[key] !== value) return false;
  if (/^["']/.test(value)) return true;
  const numeric = key === 'x' || typeof rows[0].y === 'number';
  return numeric && /^(?:[+-]?\.?|[+-]?(?:\d+\.?\d*|\.\d+)[eE][+-]?)$/.test(value);
}

/** X is numeric. Infer Y without coercing category strings such as "001". */
function hasScatterCategories(data: ScatterDatum[]) {
  const category = typeof data[0]?.y === 'string';
  for (const [index, row] of data.entries()) {
    if (!Number.isFinite(row?.x))
      throw new Error(
        `Invalid scatter data: row ${index + 1}, axis x needs a finite number; put categories on y.`,
      );
    if (typeof row.y !== 'string' && !Number.isFinite(row.y))
      throw new Error(
        `Invalid scatter data: row ${index + 1}, axis y needs a finite number or a string.`,
      );
    if ((typeof row.y === 'string') !== category)
      throw new Error(`Invalid scatter data: row ${index + 1}, axis y mixes numbers and strings.`);
  }
  return category;
}

function resolveScatterAnnotations<T extends object>(
  annotations: RendererAnnotation<T, 'g2', 'scatter'>[] | undefined,
  category: boolean,
) {
  return annotations?.flatMap((annotation) => {
    const policy = axisPolicy[annotation.type];
    if (!category) return policy === 'category' ? [] : [annotation];
    if (policy === 'numeric') return [];
    if (policy === 'inferX') {
      // A target path uses Y values. Only a fixed target can use the sole numeric axis.
      if (annotation.type === 'target' && !Number.isFinite(annotation.target)) return [];
      if ('axis' in annotation && annotation.axis !== undefined && annotation.axis !== 'x')
        return [];
      return [{ ...annotation, axis: 'x' as const }];
    }
    return [annotation];
  });
}

function isPositiveSize(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

type SizeExtent = [min: number, max: number];

export function getPointSizeExtent(data: { size?: number }[]): SizeExtent {
  let min = Infinity;
  let max = 0;
  for (const { size } of data) {
    if (!isPositiveSize(size)) continue;
    min = Math.min(min, size);
    max = Math.max(max, size);
  }
  return [min, max];
}

function resolvePointSize([min, max]: SizeExtent, pointSize: unknown) {
  if (max === 0) return undefined;

  const radius = isPositiveSize(pointSize) ? pointSize : CHART_STYLE_DEFAULTS.scatterPointSize;
  if (min >= max) return radius;

  // G2's size channel takes a radius, so its square must be proportional to the field.
  const maxRoot = Math.sqrt(max);
  return ({ size }: { size?: number }) =>
    isPositiveSize(size) ? 2 * (Math.sqrt(size) / maxRoot) * radius : radius;
}
