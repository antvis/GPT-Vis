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
  getState,
  getTooltip,
  panelAxis,
  panelColor,
  panelPadding,
  renderChart,
  type PanelContext,
} from '../../util';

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
  let cleanupInteraction: (() => void) | null = null;

  /**
   * Render the area chart with the given configuration.
   */
  const render = (config: AreaConfig): void => {
    const { data = [], theme = chartTheme, stack = false, style: localStyle = {} } = config;

    // Clean up previous chart if exists
    if (chart) {
      cleanupAnnotations?.();
      cleanupInteraction?.();
      cleanupInteraction = null;
      chart.destroy();
    }

    const appearance = getThemeObject('area', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const mini = getMini(config.mini);
    const hasGroupField = data[0]?.group !== undefined;
    const stacked = stack && hasGroupField;
    // Stacks derive the range after stackY. A shared panel owns its own domain.
    const extent = mini.enabled && !stacked && !panel ? getPaddedExtent(data) : undefined;
    const baseline = extent?.domain[0];
    const axis = getAxis(
      {
        chart: { type: 'area' },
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
    const series = { type: 'area', grouped: hasGroupField, mini } as const;
    const tooltip = getTooltip({
      ...series,
      locale,
      axisYTitle: config.axisYTitle,
      tooltip: config.tooltip,
    });
    const areaMark = {
      fillOpacity: CHART_STYLE_DEFAULTS.areaOpacity,
      ...appearance.mark.area,
    };
    const lineMark = {
      lineWidth: CHART_STYLE_DEFAULTS.lineWidth,
      strokeOpacity: CHART_STYLE_DEFAULTS.lineOpacity,
      ...appearance.mark.line,
    };

    const lineWidth = lineMark.lineWidth;
    const colors = rendererTheme.category10 as string[];
    const backgroundColor = rendererTheme.view!.viewFill as string;
    const fillColor = getLinearGradientColor(colors[0] || DEFAULT_COLOR, backgroundColor);
    const areaOpacity = areaMark.fillOpacity ?? CHART_STYLE_DEFAULTS.areaOpacity;

    // Create chart
    chart = createChart({ container, width, height });

    const transform = stacked ? [{ type: 'stackY' }] : [];
    const highlight = hasGroupField && !mini.enabled;
    const children: any[] = [
      {
        type: 'area',
        // Zero can be far outside a mini chart's visible domain.
        ...(baseline !== undefined ? { encode: { y1: () => baseline } } : {}),
        style: hasGroupField ? areaMark : { ...areaMark, fill: fillColor },
        animate: getChartAnimation(hasRendered, 'fadeIn', mini),
        tooltip: false,
        state: highlight ? getState({ type: 'area', opacity: areaOpacity }) : undefined,
      },
      {
        type: 'line',
        style: hasGroupField
          ? lineMark
          : { lineCap: 'round', lineJoin: 'round', ...lineMark, stroke: colors[0] },
        animate: getChartAnimation(hasRendered, { type: 'line', chart, style: lineMark }, mini),
        tooltip,
        state: highlight ? getState({ type: 'line', lineWidth }) : undefined,
      },
    ];

    const isolated = mini.enabled ? getIsolatedPoints(data) : undefined;
    if (mini.enabled ? isolated : !hasGroupField && data.length <= 24) {
      const { size: pointSize, ...pointMark } = appearance.point.markStyle();
      children.push({
        type: 'point',
        encode: {
          x: 'time',
          y: 'value',
          size: pointSize,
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
      transform,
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
      chartType: 'area',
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
    render: withAnnotationDefaults('area', render),
    destroy,
    fit: () => chart?.forceFit(),
  };
}
