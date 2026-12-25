import type { Chart } from '@antv/g2';
import { bindAnnotations, withAnnotationDefaults } from '../../annotation';
import type { RendererAnnotation } from '../../annotation/registry';
import { getThemeObject } from '../../theme/g2';
import type {
  SeriesLineStyle,
  TooltipConfig,
  VisualizationOptions,
  VisualizationTheme,
} from '../../types';
import {
  bindSeriesInteraction,
  CHART_STYLE_DEFAULTS,
  createChart,
  getAxis,
  getChartAnimation,
  getChartTitle,
  getInteraction,
  getIsolatedPoints,
  getLegend,
  getMini,
  getPaddedExtent,
  getTooltip,
  panelAxis,
  panelColor,
  panelPadding,
  renderChart,
  type PanelContext,
} from '../../util';

/**
 * LineDataItem is the type for each data item in the line chart.
 */
export type LineDataItem = {
  time: string | number;
  value: number;
  group?: string;
};

/**
 * LineConfig defines the configuration for rendering the line chart.
 */
export interface LineConfig {
  type?: 'line';
  data: LineDataItem[];
  /** Use the built-in miniature chart with simplified axis labels. */
  mini?: boolean;
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  axisXFormat?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
  theme?: VisualizationTheme;
  style?: SeriesLineStyle;
  annotations?: RendererAnnotation<LineDataItem, 'g2', 'line'>[];
}

/**
 * LineInstance represents a line chart instance with render and destroy methods.
 */
export interface LineInstance {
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
  const { container, width, height, locale, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;
  let hasRendered = false;
  let cleanupInteraction: (() => void) | null = null;
  let cleanupAnnotations: (() => void) | undefined;

  /**
   * Render the line chart with the given configuration.
   */
  const render = (config: LineConfig): void => {
    const { data = [], theme = chartTheme, style: localStyle = {} } = config;

    // Clean up previous chart if exists
    if (chart) {
      cleanupAnnotations?.();
      cleanupInteraction?.();
      cleanupInteraction = null;
      chart.destroy();
    }

    const appearance = getThemeObject('line', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const mini = getMini(config.mini);
    const hasGroupField = data[0]?.group !== undefined;
    const extent = mini.enabled && !panel ? getPaddedExtent(data) : undefined;
    const axis = getAxis(
      {
        chart: { type: 'line' },
        mini,
        data,
        extent,
        axisXTitle: config.axisXTitle,
        axisYTitle: config.axisYTitle,
        axisXFormat: config.axisXFormat,
        axisYFormat: config.axisYFormat,
        ...panelAxis(panel, data, 'time'),
        locale,
        container,
        chartWidth: width,
        chartHeight: height,
      },
      rendererTheme,
    );
    const legend = getLegend({
      visible: hasGroupField && !panel?.groups,
      mini,
    });
    const series = { type: 'line', grouped: hasGroupField, mini } as const;
    const tooltip = getTooltip({
      ...series,
      locale,
      axisYTitle: config.axisYTitle,
      tooltip: config.tooltip,
    });
    const lineMark = {
      lineWidth: CHART_STYLE_DEFAULTS.lineWidth,
      lineCap: 'round',
      lineJoin: 'round',
      ...appearance.mark.line,
    };
    const colors = rendererTheme.category10 as string[];

    // Create chart
    chart = createChart({ container, width, height });

    const children: any[] = [
      {
        type: 'line',
        tooltip,
        style: {
          ...lineMark,
          ...(!hasGroupField ? { stroke: colors[0] } : {}),
        },
        animate: getChartAnimation(hasRendered, { type: 'line', chart, style: lineMark }, mini),
      },
    ];

    const isolated = mini.enabled ? getIsolatedPoints(data) : undefined;
    if (mini.enabled ? isolated : data.length <= (hasGroupField ? 36 : 24)) {
      const { size: pointSize, ...pointMark } = appearance.point.markStyle();
      children.push({
        type: 'point',
        encode: {
          x: 'time',
          y: 'value',
          size: pointSize,
          ...(hasGroupField ? { color: 'group' } : {}),
        },
        animate: getChartAnimation(hasRendered, 'fadeIn', mini),
        tooltip: false,
        style: { ...pointMark, ...isolated },
      });
    }

    // Configure chart options
    // Note: Using 'any' type due to G2's complex type system with transformations
    // This is consistent with how G2 5.0 is used elsewhere in the codebase
    const chartOptions: any = {
      type: 'view',
      data,
      encode: { x: 'time', y: 'value', ...(hasGroupField && { color: 'group' }) },
      children,
      title: getChartTitle(config.title, config.subtitle),
      scale: {
        ...(hasGroupField && { color: panelColor(data, colors, panel) }),
        y: panel?.y ?? axis.valueScale ?? { nice: true },
        ...((panel?.x || axis.timeScale) && { x: panel?.x ?? axis.timeScale }),
      },
      axis: axis.axis,
      ...axis.layout(),
      ...(!mini.enabled && panelPadding(panel, axis.measureBottom)),
      ...mini.layout(config.title),
      legend,
      interaction: getInteraction({ ...series, color: colors[0] }),
      theme: rendererTheme,
    };

    chart.options(chartOptions);
    cleanupAnnotations = bindAnnotations({
      renderer: 'g2',
      chartType: 'line',
      locale,
      mini: mini.enabled,
      layout: panel?.layout,
      chart,
      annotations: config.annotations,
      mapping: { x: 'time', y: 'value', series: hasGroupField ? 'group' : undefined, data },
      themeObject: appearance,
    });
    axis.bind?.(chart);
    cleanupInteraction = bindSeriesInteraction(chart, mini, rendererTheme.type, axis.crosshair);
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
    render: withAnnotationDefaults('line', render),
    destroy,
    fit: () => chart?.forceFit(),
  };
}
