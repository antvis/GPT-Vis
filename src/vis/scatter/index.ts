import { Chart } from '@antv/g2';
import { bindAnnotations, getCategoryDetails, getDumbbellPairs } from '../../annotation';
import type { RendererAnnotation } from '../../annotation/registry';
import { getThemeObject } from '../../theme/g2';
import type {
  DataLabelConfig,
  ThemeStyle,
  VisualizationOptions,
  VisualizationTheme,
} from '../../types';
import {
  CHART_STYLE_DEFAULTS,
  getAxis,
  getChartAnimation,
  getColorLegend,
  getLabels,
  getPointHighlightState,
} from '../../util';
import { getCartesianSize } from '../../util/component/axis';
import { getScatterTieOffsets, hasScatterCategories } from './category';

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

/** Accept business fields without requiring caller interfaces to have an index signature. */
type WithFields<T> = T | (T & Record<string, unknown>);
type CategoricalRow = ScatterDataItem<string>;
type ScatterDatum = ScatterDataItem | CategoricalRow;
type AnnotationRow = ScatterDataItem<number | string> & Record<string, unknown>;

const categoryOnly = ['sideColumns', 'dumbbell'] as const;
const numericYOnly = [
  'centroid',
  'quadrant',
  'minY',
  'maxY',
  'thresholdY',
  'thresholdHighlight',
  'rangeInside',
  'rangeOutside',
  'topN',
  'bottomN',
  'outlier',
  'contribution',
] as const;
const statistics = ['mean', 'median', 'quantile'] as const;
type CategoryOnly = (typeof categoryOnly)[number];
type NumericYOnly = (typeof numericYOnly)[number];
type Statistic = (typeof statistics)[number];
type CategoryAnnotations<A> =
  | Exclude<A, { type: NumericYOnly | Statistic | 'target' }>
  | (Extract<A, { type: Statistic }> & { axis?: 'x' })
  | (Extract<A, { type: 'target' }> & { axis?: 'x'; target: number });
type ScatterAnnotation<T extends ScatterDatum> = T extends CategoricalRow
  ? CategoryAnnotations<RendererAnnotation<T, 'g2', 'scatter'>>
  : Exclude<RendererAnnotation<T, 'g2', 'scatter'>, { type: CategoryOnly }>;

/**
 * ScatterConfig defines the configuration for rendering the scatter chart.
 */
export interface ScatterConfig<T extends ScatterDatum = WithFields<ScatterDataItem>> {
  type?: 'scatter';
  data: T[];
  annotations?: ScatterAnnotation<T>[];
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
  label?: DataLabelConfig;
}

/** Internal registry input; the default ScatterConfig keeps its published numeric rows. */
export type ScatterInput = ScatterConfig | ScatterConfig<WithFields<CategoricalRow>>;

/**
 * ScatterInstance represents a scatter chart instance with render and destroy methods.
 */
export interface ScatterInstance {
  render<T extends ScatterDatum>(config: ScatterConfig<T>): void;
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
export const Scatter = (options: VisualizationOptions): ScatterInstance => {
  const { container, width, height, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;
  let hasRendered = false;
  let cleanupAnnotations: (() => void) | undefined;

  /**
   * Render the scatter chart with the given configuration.
   */
  const render: ScatterInstance['render'] = (config) => {
    const {
      data = [],
      theme = chartTheme,
      title,
      subtitle,
      axisXTitle,
      axisYTitle,
      label,
      annotations: requestedAnnotations,
      style: localStyle = {},
    } = config;

    const category = hasScatterCategories(data);
    const annotations = resolveScatterAnnotations<AnnotationRow>(requestedAnnotations, category);

    // Clean up previous chart if exists
    if (chart) {
      cleanupAnnotations?.();
      chart.destroy();
    }

    const rows = data;
    const hasGroupField = category
      ? rows.some(({ group }) => group !== undefined)
      : data[0]?.group !== undefined;
    const hasSizeField = rows.some(({ size }) => size !== undefined);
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
    const size = hasSizeField && !hidePoints ? resolvePointSize(rows, pointSize) : undefined;
    const axisOptions = { container, chartWidth: width, chartHeight: height };
    const details = getCategoryDetails<AnnotationRow>(
      category ? rows : [],
      annotations,
      {
        ...axisOptions,
        transposed: false,
        categoryOnY: true,
      },
      rendererTheme,
    );
    const offsets = getScatterTieOffsets(
      category && annotations?.some(({ type }) => type === 'dumbbell')
        ? getDumbbellPairs<ScatterDatum>(rows, 'y', 'group')
        : [],
    );
    const pairSide = (row: ScatterDatum) => offsets.get(row) ?? 0;
    const categories = category ? rows.map((row) => row.y) : [];
    const categoryCount = offsets.size ? new Set(categories).size : 0;
    const encode = {
      x: 'x',
      y: 'y',
      ...(hasGroupField ? { color: 'group' } : {}),
      size: size ?? pointSize,
      ...(offsets.size
        ? {
            dy: (row: ScatterDatum) => {
              const { height } = getCartesianSize(axisOptions);
              return pairSide(row) * Math.min(0.26 / categoryCount, 9 / height);
            },
          }
        : {}),
    };
    const scale = {
      y: category ? { type: 'band', range: [0, 1] } : { type: 'linear', nice: true },
      x: { type: 'linear', nice: true },
      ...(hasGroupField ? { color: { range: colors } } : {}),
      ...(typeof size === 'function' ? { size: { type: 'identity' } } : {}),
    };
    const legend = getColorLegend(hasGroupField);

    const point = {
      animate: category ? false : getChartAnimation(hasRendered, 'fadeIn'),
      type: 'point',
      data: rows,
      encode,
      ...(label
        ? {
            labels: getLabels(rendererTheme, {
              type: 'scatter',
              label,
              buildText: (formatValue) => (row: ScatterDatum) => {
                const value = row.label ?? (category ? row.x : row.y);
                return typeof value === 'number' && Number.isFinite(value)
                  ? formatValue(value)
                  : typeof value === 'string'
                    ? value
                    : '';
              },
              style: {
                position: (row: ScatterDatum) => (pairSide(row) > 0 ? 'bottom' : 'top'),
                textAlign: 'center',
                textBaseline: (row: ScatterDatum) => (pairSide(row) > 0 ? 'top' : 'bottom'),
                style: {
                  transform: (row: ScatterDatum) =>
                    `translate(0px, ${pairSide(row) > 0 ? 3 : -3}px)`,
                },
              },
            }),
          }
        : {}),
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
                value: d.x,
              }),
              ...details.tooltipItems,
            ]
          : [
              { channel: 'x', name: axisXTitle ?? 'x' },
              { channel: 'y', name: axisYTitle ?? 'y' },
            ],
      },
    };
    const marks = details.marks;
    const chartOptions: any = {
      ...(marks.length ? { type: 'view', children: [point, ...marks] } : point),
      ...details.view,
      title: title ? { title, subtitle } : '',
      legend: legend && scale.size ? { ...legend, size: false } : legend,
      scale,
      axis: getAxis(
        {
          ...axisOptions,
          yValues: categories,
          axisXTitle,
          axisYTitle,
          chart: { type: 'scatter', categoryOnY: category },
        },
        rendererTheme,
      ).axis,
      interaction: {
        tooltip: true,
        elementHighlight: { delay: CHART_STYLE_DEFAULTS.interactionDelay },
      },

      theme: rendererTheme,
    };

    chart.options(chartOptions);
    details.bind?.(chart);
    const annotationOptions = {
      renderer: 'g2' as const,
      chartType: 'scatter' as const,
      chart,
      themeObject: appearance,
    };
    const series = hasGroupField ? 'group' : undefined;
    cleanupAnnotations = bindAnnotations<AnnotationRow>({
      ...annotationOptions,
      annotations,
      onVisibleData: details.onVisibleData,
      mapping: {
        x: 'x',
        y: 'y',
        series,
        data: rows,
      },
    });
    chart.render();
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
  };
};

function resolveScatterAnnotations<T extends object>(
  annotations: RendererAnnotation<T, 'g2', 'scatter'>[] | undefined,
  category: boolean,
) {
  return annotations?.flatMap((annotation) => {
    const hasType = (types: readonly string[]) => types.includes(annotation.type);
    if (!category) return hasType(categoryOnly) ? [] : [annotation];
    if (hasType(numericYOnly)) return [];
    if (hasType(statistics) || annotation.type === 'target') {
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

function resolvePointSize(data: { size?: number }[], pointSize: unknown) {
  let min = Infinity;
  let max = 0;
  for (const { size } of data) {
    if (!isPositiveSize(size)) continue;
    min = Math.min(min, size);
    max = Math.max(max, size);
  }

  const radius = isPositiveSize(pointSize) ? pointSize : CHART_STYLE_DEFAULTS.scatterPointSize;
  if (min >= max) return radius;

  // G2's size channel takes a radius, so its square must be proportional to the field.
  const maxRoot = Math.sqrt(max);
  return ({ size }: { size?: number }) =>
    isPositiveSize(size) ? 2 * (Math.sqrt(size) / maxRoot) * radius : radius;
}
