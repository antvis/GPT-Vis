import { Chart } from '@antv/g2';
import { bindAnnotations } from '../../annotation';
import type { RendererAnnotation } from '../../annotation/registry';
import { getThemeObject } from '../../theme/g2';
import type { ThemeStyle, VisualizationOptions, VisualizationTheme } from '../../types';
import {
  CHART_STYLE_DEFAULTS,
  getAxis,
  getChartAnimation,
  getColorLegend,
  getPointHighlightState,
} from '../../util';
import { panelColor, renderChart, type PanelContext } from '../../util/component/panel';

/**
 * ScatterDataItem is the type for each data item in the scatter chart.
 */
export type ScatterDataItem = {
  x: number;
  y: number;
  group?: string;
  /** Optional positive observation value (e.g. population) for point area, not a pixel radius. */
  size?: number;
};

/** Accept business fields without requiring caller interfaces to have an index signature. */
type ScatterRow = ScatterDataItem | (ScatterDataItem & Record<string, unknown>);

/** Distribute row alternatives so custom selector and weight fields remain available. */
type ScatterAnnotation<T extends ScatterDataItem> = T extends ScatterDataItem
  ? RendererAnnotation<T, 'g2', 'scatter'>
  : never;

/**
 * ScatterConfig defines the configuration for rendering the scatter chart.
 */
export interface ScatterConfig<T extends ScatterDataItem = ScatterRow> {
  type?: 'scatter';
  data: T[];
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
  annotations?: ScatterAnnotation<T>[];
}

/**
 * ScatterInstance represents a scatter chart instance with render and destroy methods.
 */
export interface ScatterInstance {
  render: <T extends ScatterDataItem>(config: ScatterConfig<T>) => void;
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
  const { container, width, height, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;
  let hasRendered = false;
  let cleanupAnnotations: (() => void) | undefined;

  /**
   * Render the scatter chart with the given configuration.
   */
  const render = <T extends ScatterDataItem>(config: ScatterConfig<T>): void => {
    const {
      data = [],
      theme = chartTheme,
      title,
      subtitle,
      axisXTitle,
      axisYTitle,
      style: localStyle = {},
    } = config;

    // Clean up previous chart if exists
    if (chart) {
      cleanupAnnotations?.();
      chart.destroy();
    }

    const hasGroupField = data.length > 0 && data[0]?.group !== undefined;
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
      y: panel?.y ?? { nice: true },
      x: panel?.x ?? { nice: true },
      ...(hasGroupField ? { color: panelColor(data, colors, panel) } : {}),
      ...(typeof size === 'function' ? { size: { type: 'identity' } } : {}),
    };
    const legend = getColorLegend(hasGroupField && !panel?.groups);

    // Configure chart options
    // Note: Using 'any' type due to G2's complex type system with transformations
    // This is consistent with how G2 5.0 is used elsewhere in the codebase
    const chartOptions: any = {
      animate: getChartAnimation(hasRendered, 'fadeIn'),
      type: 'point',
      data,
      title: title ? { title, subtitle } : '',
      ...(panel ? { paddingLeft: 62, paddingRight: 8, paddingBottom: 52, paddingTop: 12 } : {}),
      encode,
      legend: legend && scale.size ? { ...legend, size: false } : legend,
      scale,
      axis: getAxis({ axisXTitle, axisYTitle, chart: { type: 'scatter' } }, rendererTheme).axis,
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
        title: (d: any) => (d?.group ? d.group : false),
        items: [
          { channel: 'x', name: axisXTitle ?? 'x' },
          { channel: 'y', name: axisYTitle ?? 'y' },
        ],
      },
      interaction: {
        tooltip: true,
        elementHighlight: { delay: CHART_STYLE_DEFAULTS.interactionDelay },
      },

      theme: rendererTheme,
    };

    chart.options(chartOptions);
    cleanupAnnotations = bindAnnotations({
      renderer: 'g2',
      chartType: 'scatter',
      layout: panel?.layout,
      chart,
      annotations: config.annotations,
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

function isPositiveSize(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

type SizeExtent = [min: number, max: number];

export function getPointSizeExtent(data: ScatterDataItem[]): SizeExtent {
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
  return ({ size }: ScatterDataItem) =>
    isPositiveSize(size) ? 2 * (Math.sqrt(size) / maxRoot) * radius : radius;
}
