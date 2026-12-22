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
  getLineHighlightState,
  getSeriesHighlightByColorInteraction,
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
 * AreaDataItem is the type for each data item in the area chart.
 */
export type AreaDataItem = {
  time: string | number;
  value: number;
  group?: string;
};

/**
 * AreaConfig defines the configuration for rendering the area chart.
 */
export interface AreaConfig {
  type?: 'area';
  data: AreaDataItem[];
  stack?: boolean;
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  axisXFormat?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
  annotations?: RendererAnnotation<AreaDataItem, 'g2', 'area'>[];
}

/**
 * AreaInstance represents an area chart instance with render and destroy methods.
 */
export interface AreaInstance {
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
  const { container, width, height, locale, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;
  let cleanupAnnotations: (() => void) | undefined;
  let hasRendered = false;
  let cleanupCrosshairAxisLabels: (() => void) | null = null;

  /**
   * Render the area chart with the given configuration.
   */
  const render = (config: AreaConfig): void => {
    const {
      data = [],
      theme = chartTheme,
      title,
      subtitle,
      axisXTitle,
      axisYTitle,
      stack = false,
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

    const appearance = getThemeObject('area', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const cartesianAxis = getAxis(
      { ...cartesianAxisOptions, chart: { type: 'area' } },
      rendererTheme,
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
    const baseTheme = rendererTheme.type;

    const lineWidth = lineMark.lineWidth;
    const colors = rendererTheme.category10 as string[];
    const backgroundColor = rendererTheme.view!.viewFill as string;
    const fillColor = getLinearGradientColor(colors[0] || DEFAULT_COLOR, backgroundColor);
    const areaOpacity = areaMark.fillOpacity ?? CHART_STYLE_DEFAULTS.areaOpacity;
    const formatValue = getTooltipFormatter(config.tooltip, locale);
    const tooltip = {
      items: [
        (d: any) => ({
          name: hasGroupField ? d.group : axisYTitle || d.time,
          value: formatValue(d.value),
        }),
      ],
    };

    // Create chart
    chart = new Chart({
      container,
      width,
      height,
      autoFit: true,
    });

    // Configure chart encode and transform based on stack and group
    let encode: any = {};
    let transform: any = [];
    const scaleConfig: any = { y: panel?.y ?? { nice: true }, ...(panel?.x && { x: panel.x }) };
    let children: any = [];

    if (hasGroupField && stack) {
      // Stacked area chart
      encode = { x: 'time', y: 'value', color: 'group' };
      transform = [{ type: 'stackY' }];
      scaleConfig.color = panelColor(data, colors, panel);
      children = [
        {
          type: 'area',
          style: areaMark,
        },
        { type: 'line', style: lineMark },
      ];
    } else if (hasGroupField) {
      // Multi-line area chart (not stacked)
      encode = { x: 'time', y: 'value', color: 'group' };
      scaleConfig.color = panelColor(data, colors, panel);
      children = [
        {
          type: 'area',
          style: areaMark,
        },
        { type: 'line', style: lineMark },
      ];
    } else {
      // Single area chart
      encode = { x: 'time', y: 'value' };
      children = [
        {
          type: 'area',
          style: {
            ...areaMark,
            fill: fillColor,
          },
        },
        {
          type: 'line',
          style: {
            lineCap: 'round',
            lineJoin: 'round',
            ...lineMark,
            stroke: colors[0],
          },
        },
      ];
    }

    children = children.map((child: any) => ({
      ...child,
      animate: getChartAnimation(hasRendered, child.type === 'line' ? 'pathIn' : 'fadeIn'),
      tooltip: child.type === 'line' ? tooltip : false,
      state: hasGroupField
        ? child.type === 'area'
          ? {
              active: { fillOpacity: Math.min(areaOpacity + 0.1, 1) },
              inactive: { fillOpacity: 0.07 },
            }
          : getLineHighlightState(lineWidth)
        : undefined,
    }));

    if (!hasGroupField && data.length <= 24) {
      const { size: pointSize, ...pointMark } = pointStyle;
      children.push({
        type: 'point',
        encode: {
          x: 'time',
          y: 'value',
          size: pointSize,
        },
        animate: getChartAnimation(hasRendered, 'fadeIn'),
        tooltip: false,
        style: {
          ...pointMark,
          fill: colors[0],
        },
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
      transform,
      children,
      scale: scaleConfig,
      axis: cartesianAxis.axis,
      ...cartesianAxis.layout(),
      ...panelPadding(panel, cartesianAxis.measureBottom),
      legend: getColorLegend(hasGroupField && !panel?.groups),
      interaction: {
        tooltip: getSharedTooltipInteraction({ crosshairs: true }),
        ...(hasGroupField ? getSeriesHighlightByColorInteraction() : {}),
      },

      theme: rendererTheme,
    };

    chart.options(chartOptions);
    cleanupAnnotations = bindAnnotations({
      renderer: 'g2',
      chartType: 'area',
      locale,
      layout: panel?.layout,
      chart,
      annotations: config.annotations,
      mapping: { x: 'time', y: 'value', series: hasGroupField ? 'group' : undefined, data },
      themeObject: appearance,
    });
    cartesianAxis.bind(chart);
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
