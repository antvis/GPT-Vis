import { Chart } from '@antv/g2';
import { bindAnnotations } from '../../annotation';
import type { RendererAnnotation } from '../../annotation/registry';
import { getThemeObject } from '../../theme/g2';
import type {
  ThemeStyle,
  TooltipConfig,
  VisualizationOptions,
  VisualizationTheme,
} from '../../types';
import {
  bindCrosshairAxisLabels,
  CHART_STYLE_DEFAULTS,
  getAxis,
  getChartAnimation,
  getColorLegend,
  getSharedTooltipInteraction,
} from '../../util';
import {
  panelAxis,
  panelColor,
  panelPadding,
  renderChart,
  type PanelContext,
} from '../../util/component/panel';
import { getTooltipFormatter } from '../../util/number-format';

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
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  axisXFormat?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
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
  let cleanupCrosshairAxisLabels: (() => void) | null = null;
  let cleanupAnnotations: (() => void) | undefined;

  /**
   * Render the line chart with the given configuration.
   */
  const render = (config: LineConfig): void => {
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
      cleanupCrosshairAxisLabels?.();
      cleanupCrosshairAxisLabels = null;
      chart.destroy();
    }

    const hasGroupField = data.length > 0 && data[0]?.group !== undefined;
    const cartesianAxisOptions = {
      locale,
      axisXFormat: config.axisXFormat,
      axisYFormat: config.axisYFormat,
      axisXTitle,
      axisYTitle,
      ...panelAxis(panel, data, 'time'),
      container,
      chartWidth: width,
      chartHeight: height,
    };

    const appearance = getThemeObject('line', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const colors = rendererTheme.category10 as string[];
    const cartesianAxis = getAxis(
      { ...cartesianAxisOptions, chart: { type: 'line' } },
      rendererTheme,
    );
    const lineMark = {
      lineWidth: CHART_STYLE_DEFAULTS.lineWidth,
      lineCap: 'round',
      lineJoin: 'round',
      ...appearance.mark.line,
    };
    const baseTheme = rendererTheme.type;

    const formatValue = getTooltipFormatter(config.tooltip, locale);
    const tooltip = {
      items: [
        (d: any) => ({
          name: hasGroupField ? d.group : axisYTitle || d.time,
          value: formatValue(d.value),
        }),
      ],
    };
    const lineAnimation = getChartAnimation(hasRendered, 'pathIn');
    const pointAnimation = getChartAnimation(hasRendered, 'fadeIn');

    // Create chart
    chart = new Chart({
      container,
      width,
      height,
      autoFit: true,
    });

    // Configure chart encode based on whether there's a group field
    let encode: any = {};
    const scaleConfig: any = { y: panel?.y ?? { nice: true }, ...(panel?.x && { x: panel.x }) };

    if (hasGroupField) {
      encode = { x: 'time', y: 'value', color: 'group' };
      scaleConfig.color = panelColor(data, colors, panel);
    } else {
      encode = { x: 'time', y: 'value' };
    }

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

    const showPoints = data.length <= (hasGroupField ? 36 : 24);
    if (showPoints) {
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
        style: pointMark,
      });
    }

    // Configure chart options
    // Note: Using 'any' type due to G2's complex type system with transformations
    // This is consistent with how G2 5.0 is used elsewhere in the codebase
    const chartOptions: any = {
      type: 'view',
      data,
      title: title ? { title, subtitle } : '',
      encode,
      children,
      scale: scaleConfig,
      axis: cartesianAxis.axis,
      ...cartesianAxis.layout(),
      ...panelPadding(panel, cartesianAxis.measureBottom),
      legend: getColorLegend(hasGroupField && !panel?.groups),
      interaction: {
        tooltip: getSharedTooltipInteraction({ crosshairs: true }),
      },

      theme: rendererTheme,
    };

    chart.options(chartOptions);
    cartesianAxis.bind(chart);
    cleanupAnnotations = bindAnnotations({
      renderer: 'g2',
      chartType: 'line',
      locale,
      layout: panel?.layout,
      chart,
      annotations: config.annotations,
      mapping: { x: 'time', y: 'value', series: hasGroupField ? 'group' : undefined, data },
      themeObject: appearance,
    });
    cleanupCrosshairAxisLabels = bindCrosshairAxisLabels(chart, baseTheme, cartesianAxis.crosshair);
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
      cleanupCrosshairAxisLabels?.();
      cleanupCrosshairAxisLabels = null;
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
