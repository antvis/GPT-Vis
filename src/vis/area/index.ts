import type { Chart } from '@antv/g2';
import { bindAnnotations, withAnnotationDefaults } from '../../annotation';
import type { RendererAnnotation } from '../../annotation/registry';
import { getThemeObject } from '../../theme/g2';
import type {
  CompactConfig,
  ThemeStyle,
  TooltipConfig,
  VisualizationOptions,
  VisualizationTheme,
} from '../../types';
import type { TrendDataItem, TrendTooltipControls } from '../../types/trend';
import {
  CHART_STYLE_DEFAULTS,
  createChart,
  getChartAnimation,
  getState,
  getTrendView,
  renderChart,
  trendTooltipControls,
  type PanelContext,
} from '../../util';

/**
 * AreaDataItem is the type for each data item in the area chart.
 */
export type AreaDataItem = TrendDataItem;

/**
 * AreaConfig defines the configuration for rendering the area chart.
 */
export interface AreaConfig {
  type?: 'area';
  data: AreaDataItem[];
  /** Render an inline trend for a metric or table cell. */
  compact?: CompactConfig;
  /** Show the native tooltip, crosshair and marker. Defaults to true. */
  tooltip?: boolean | TooltipConfig;
  axisXFormat?: string;
  axisYFormat?: string;
  stack?: boolean;
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
  annotations?: RendererAnnotation<AreaDataItem, 'g2', 'area'>[];
}

/**
 * AreaInstance represents an area chart instance with render and destroy methods.
 */
export interface AreaInstance extends TrendTooltipControls {
  render: (config: AreaConfig) => void;
  destroy: () => void;
}

const getLinearGradientColor = (color: string, backgroundColor = 'white') =>
  `linear-gradient(-90deg, ${backgroundColor} 0%, ${color} 100%)`;
const DEFAULT_COLOR = '#3A95FF';

/**
 * Area chart component using G2 5.0.
 *
 * @example
 * ```ts
 * const area = Area({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 * });
 *
 * area.render({
 *   type: 'area',
 *   data: [
 *     { time: '1 月', value: 23.895 },
 *     { time: '2 月', value: 23.695 },
 *     { time: '3 月', value: 23.655 },
 *   ],
 *   title: '1月到3月股票价格的变化',
 *   axisXTitle: '月份',
 *   axisYTitle: '价格',
 * });
 *
 * area.destroy();
 * ```
 */
export const Area = (options: VisualizationOptions): AreaInstance => createArea(options);

export function createArea(options: VisualizationOptions, panel?: PanelContext) {
  const { container, width, height, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;
  let cleanupAnnotations: (() => void) | undefined;
  let hasRendered = false;
  let cleanupInteraction: (() => void) | null = null;

  /**
   * Render the area chart with the given configuration.
   */
  const render = (config: AreaConfig): void => {
    const { data = [], theme = chartTheme, stack = false, style: localStyle = {} } = config;
    const compact = !!config.compact;

    // Clean up previous chart if exists
    if (chart) {
      cleanupAnnotations?.();
      cleanupInteraction?.();
      cleanupInteraction = null;
      chart.destroy();
    }

    const hasGroupField = data.length > 0 && data[0]?.group !== undefined;
    const appearance = getThemeObject('area', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const { view, bind, baseline, tooltip, points } = getTrendView(
      'area',
      config,
      options,
      rendererTheme,
      panel,
    );
    const areaMark = {
      fillOpacity: CHART_STYLE_DEFAULTS.areaOpacity,
      ...appearance.mark.area,
    };
    const lineMark = {
      lineWidth: CHART_STYLE_DEFAULTS.lineWidth,
      strokeOpacity: CHART_STYLE_DEFAULTS.lineOpacity,
      ...appearance.mark.line,
    };
    const pointStyle = {
      shape: 'point',
      size: CHART_STYLE_DEFAULTS.pointSize,
      lineWidth: CHART_STYLE_DEFAULTS.pointLineWidth,
      stroke: rendererTheme.view!.viewFill as string,
      ...appearance.mark.point,
    };

    const lineWidth = lineMark.lineWidth;
    const colors = rendererTheme.category10 as string[];
    const backgroundColor = rendererTheme.view!.viewFill as string;
    const fillColor = getLinearGradientColor(colors[0] || DEFAULT_COLOR, backgroundColor);
    const areaOpacity = areaMark.fillOpacity ?? CHART_STYLE_DEFAULTS.areaOpacity;

    // Create chart
    chart = createChart({ container, width, height });

    const encode = { x: 'time', y: 'value', ...(hasGroupField ? { color: 'group' } : {}) };
    const transform = hasGroupField && stack ? [{ type: 'stackY' }] : [];
    const highlight = hasGroupField && !compact;
    const children: any[] = [
      {
        type: 'area',
        // Zero can be far outside a compact chart's visible domain.
        ...(baseline !== undefined ? { encode: { y1: () => baseline } } : {}),
        style: hasGroupField ? areaMark : { ...areaMark, fill: fillColor },
        animate: getChartAnimation(hasRendered || compact, 'fadeIn'),
        tooltip: false,
        state: highlight ? getState({ type: 'area', opacity: areaOpacity }) : undefined,
      },
      {
        type: 'line',
        style: hasGroupField
          ? lineMark
          : { lineCap: 'round', lineJoin: 'round', ...lineMark, stroke: colors[0] },
        animate: getChartAnimation(hasRendered || compact, 'pathIn'),
        tooltip,
        state: highlight ? getState({ type: 'line', lineWidth }) : undefined,
      },
    ];

    if (points) {
      const { size: pointSize, ...pointMark } = pointStyle;
      children.push({
        type: 'point',
        encode: {
          x: 'time',
          y: 'value',
          size: pointSize,
        },
        animate: getChartAnimation(hasRendered || compact, 'fadeIn'),
        tooltip: false,
        style: {
          ...pointMark,
          ...(!hasGroupField && { fill: colors[0] }),
          ...points,
        },
      });
    }

    // Configure chart options
    // Note: Using 'any' type due to G2's complex type system with transformations
    // This is consistent with how G2 5.0 is used elsewhere in the codebase
    const chartOptions: any = {
      type: 'view',
      data,
      encode,
      transform,
      children,
      ...view,
      theme: rendererTheme,
    };

    chart.options(chartOptions);
    cleanupAnnotations = bindAnnotations({
      renderer: 'g2',
      chartType: 'area',
      locale: options.locale,
      compact,
      layout: panel?.layout,
      chart,
      annotations: config.annotations,
      mapping: { x: 'time', y: 'value', series: hasGroupField ? 'group' : undefined, data },
      themeObject: appearance,
    });
    cleanupInteraction = bind?.(chart) ?? null;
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
      cleanupInteraction?.();
      cleanupInteraction = null;
      chart.destroy();
      chart = null;
    }
    hasRendered = false;
  };

  return {
    ...trendTooltipControls(() => chart),
    render: withAnnotationDefaults('area', render),
    destroy,
    fit: () => chart?.forceFit(),
  };
}
