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
  getTrendView,
  renderChart,
  trendTooltipControls,
  type PanelContext,
} from '../../util';

/**
 * LineDataItem is the type for each data item in the line chart.
 */
export type LineDataItem = TrendDataItem;

/**
 * LineConfig defines the configuration for rendering the line chart.
 */
export interface LineConfig {
  type?: 'line';
  data: LineDataItem[];
  /** Render an inline trend for a metric or table cell. */
  compact?: CompactConfig;
  /** Show the native tooltip, crosshair and marker. Defaults to true. */
  tooltip?: boolean | TooltipConfig;
  axisXFormat?: string;
  axisYFormat?: string;
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
  annotations?: RendererAnnotation<LineDataItem, 'g2', 'line'>[];
}

/**
 * LineInstance represents a line chart instance with render and destroy methods.
 */
export interface LineInstance extends TrendTooltipControls {
  render: (config: LineConfig) => void;
  destroy: () => void;
}

/**
 * Line chart component using G2 5.0.
 *
 * @example
 * ```ts
 * const line = Line({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 * });
 *
 * line.render({
 *   type: 'line',
 *   data: [
 *     { time: '2015 年', value: 1700 },
 *     { time: '2016 年', value: 1500 },
 *     { time: '2017 年', value: 1200 },
 *   ],
 *   title: '出生人口变化',
 *   axisXTitle: '年份',
 *   axisYTitle: '出生人口（万人）',
 * });
 *
 * line.destroy();
 * ```
 */
export const Line = (options: VisualizationOptions): LineInstance => createLine(options);

export function createLine(options: VisualizationOptions, panel?: PanelContext) {
  const { container, width, height, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;
  let hasRendered = false;
  let cleanupInteraction: (() => void) | null = null;
  let cleanupAnnotations: (() => void) | undefined;

  /**
   * Render the line chart with the given configuration.
   */
  const render = (config: LineConfig): void => {
    const { data = [], theme = chartTheme, style: localStyle = {} } = config;
    const compact = !!config.compact;

    // Clean up previous chart if exists
    if (chart) {
      cleanupAnnotations?.();
      cleanupInteraction?.();
      cleanupInteraction = null;
      chart.destroy();
    }

    const hasGroupField = data.length > 0 && data[0]?.group !== undefined;
    const appearance = getThemeObject('line', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const { view, bind, tooltip, points } = getTrendView(
      'line',
      config,
      options,
      rendererTheme,
      panel,
    );
    const lineMark = {
      lineWidth: CHART_STYLE_DEFAULTS.lineWidth,
      lineCap: 'round',
      lineJoin: 'round',
      ...appearance.mark.line,
    };
    const colors = rendererTheme.category10 as string[];

    const lineAnimation = getChartAnimation(hasRendered || compact, 'pathIn');
    const pointAnimation = getChartAnimation(hasRendered || compact, 'fadeIn');

    // Create chart
    chart = createChart({ container, width, height });

    // Configure chart encode based on whether there's a group field
    const encode = { x: 'time', y: 'value', ...(hasGroupField ? { color: 'group' } : {}) };

    const children: any[] = [
      {
        type: 'line',
        tooltip,
        style: {
          ...lineMark,
          ...(!hasGroupField ? { stroke: colors[0] } : {}),
        },
        animate: lineAnimation,
      },
    ];

    if (points) {
      const { size: pointSize, ...pointMark } = appearance.point.markStyle(hasGroupField);
      children.push({
        type: 'point',
        encode: {
          x: 'time',
          y: 'value',
          size: pointSize,
          ...(hasGroupField ? { color: 'group' } : {}),
        },
        animate: pointAnimation,
        tooltip: false,
        style: { ...pointMark, ...points },
      });
    }

    // Configure chart options
    // Note: Using 'any' type due to G2's complex type system with transformations
    // This is consistent with how G2 5.0 is used elsewhere in the codebase
    const chartOptions: any = {
      type: 'view',
      data,
      encode,
      children,
      ...view,
      theme: rendererTheme,
    };

    chart.options(chartOptions);
    cleanupAnnotations = bindAnnotations({
      renderer: 'g2',
      chartType: 'line',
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
    render: withAnnotationDefaults('line', render),
    destroy,
    fit: () => chart?.forceFit(),
  };
}
