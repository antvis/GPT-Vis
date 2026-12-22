import { Chart } from '@antv/g2';
import { bindAnnotations } from '../../annotation';
import type { RendererAnnotation } from '../../annotation/registry';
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
  getCategoryBackgroundHighlightState,
  getCategoryHighlightInteraction,
  getColorLegend,
  getLabels,
} from '../../util';
import {
  panelColor,
  panelPadding,
  renderChart,
  type PanelContext,
} from '../../util/component/panel';
import { getTooltipFormatter } from '../../util/number-format';

/**
 * BarDataItem is the type for each data item in the bar chart.
 */
export type BarDataItem = {
  category: string;
  value: number;
  group?: string;
};

/**
 * BarConfig defines the configuration for rendering the bar chart.
 */
export interface BarConfig {
  type?: 'bar';
  data: WithFields<BarDataItem>[];
  group?: boolean;
  stack?: boolean;
  title?: string;
  subtitle?: string;
  /** Show value labels or customize their D3 number format. Defaults to `true`. */
  label?: DataLabelConfig;
  axisXTitle?: string;
  axisYTitle?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
  annotations?: RendererAnnotation<BarDataItem, 'g2', 'bar'>[];
}

/**
 * BarInstance represents a bar chart instance with render and destroy methods.
 */
export interface BarInstance {
  render: (config: BarConfig) => void;
  destroy: () => void;
}

/**
 * Bar chart component using G2 5.0.
 *
 * @example
 * ```ts
 * const bar = Bar({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 * });
 *
 * bar.render({
 *   type: 'bar',
 *   data: [
 *     { category: '2015 年', value: 80 },
 *     { category: '2016 年', value: 140 },
 *     { category: '2017 年', value: 220 },
 *   ],
 *   title: '海底捞公司外卖收入',
 *   axisXTitle: '年份',
 *   axisYTitle: '金额 （百万元）',
 * });
 *
 * bar.destroy();
 * ```
 */
export const Bar = (options: VisualizationOptions): BarInstance => createBar(options);

/** The composition host supplies a locked value scale instead of exposing new Bar options. */
export function createBar(options: VisualizationOptions, panel?: PanelContext) {
  const sharedScale = panel?.y;
  const { container, width, height, locale, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;
  let cleanupAnnotations: (() => void) | undefined;

  /**
   * Render the bar chart with the given configuration.
   */
  const render = (config: BarConfig): void => {
    const {
      data = [],
      theme = chartTheme,
      title,
      subtitle,
      label,
      axisXTitle,
      axisYTitle,
      group = false,
      stack = false,
      style: localStyle = {},
    } = config;

    // Clean up previous chart if exists
    if (chart) {
      cleanupAnnotations?.();
      chart.destroy();
    }

    const hasGroupField = data.length > 0 && data[0]?.group !== undefined;
    const appearance = getThemeObject('bar', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const intervalMark = {
      ...(rendererTheme.type !== 'academy' ? { radius: 4 } : {}),
      columnWidthRatio: CHART_STYLE_DEFAULTS.intervalWidthRatio,
      ...(!hasGroupField ? { fill: (rendererTheme.category10 as string[])[0] } : {}),
      ...appearance.mark.interval,
    };
    const baseTheme = rendererTheme.type;
    const colors = rendererTheme.category10 as string[];

    // Create chart
    chart = new Chart({
      container,
      width,
      height,
      autoFit: true,
    });

    // Configure chart encode and transform based on group/stack
    let encode: any = {};
    let transform: any = [];

    // Configure transforms based on group/stack flags
    if (hasGroupField && group) {
      transform = [{ type: 'dodgeX' }];
    }

    if (hasGroupField && stack) {
      transform = [{ type: 'stackY' }];
    }

    // Configure encode based on whether data has group field
    if (hasGroupField) {
      encode = { x: 'category', y: 'value', color: 'group' };
    } else {
      encode = { x: 'category', y: 'value' };
    }

    const layout = {
      grouped: hasGroupField && group && !stack,
      stacked: hasGroupField && stack,
    };
    const showLabel = label !== false;
    const formatValue = getTooltipFormatter(config.tooltip, locale);
    const cartesianAxis = getAxis(
      {
        chart: { type: 'bar', data, stacked: layout.stacked, labels: showLabel, sharedScale },
        locale,
        axisYFormat: config.axisYFormat,
        xValues: panel?.x?.domain ?? data.map(({ category }) => category),
        container,
        chartWidth: width,
        chartHeight: height,
        axisXTitle,
        axisYTitle,
      },
      rendererTheme,
    );
    const interval = {
      // G2 growInX currently computes interval label bounds from the animated
      // clip path, which leaves inside labels at the axis baseline. Keep the
      // interval and its labels in sync until the upstream runtime is fixed.
      animate: false,
      type: 'interval',
      data,
      encode,
      transform,
      labels: getLabels(rendererTheme, {
        type: 'bar',
        locale,
        label,
        text: 'value',
        grouped: layout.grouped,
        hasExplicitLabelFill: appearance.hasExplicitLabelFill,
      }),
      tooltip: {
        items: [
          (d: any) => ({
            name: hasGroupField ? d.group : axisYTitle || d.category,
            value: formatValue(d.value),
          }),
        ],
      },
      state: getCategoryBackgroundHighlightState(baseTheme),
      style: intervalMark,
    };
    const { referenceMarks } = cartesianAxis;
    const chartOptions: any = {
      ...(referenceMarks.length
        ? { type: 'view', children: [interval, ...referenceMarks] }
        : interval),
      title: title ? { title, subtitle } : '',
      coordinate: { transform: [{ type: 'transpose' }] },
      ...panelPadding(panel),
      scale: {
        y: cartesianAxis.valueScale,
        ...(panel?.x ? { x: panel.x } : {}),
        ...(layout.grouped && showLabel ? { x: { ...panel?.x, paddingInner: 0.44 } } : {}),
        ...(hasGroupField ? { color: panelColor(data, colors, panel) } : {}),
      },
      axis: cartesianAxis.axis,
      legend: getColorLegend(hasGroupField && !panel?.groups),
      interaction: {
        tooltip: true,
        elementHighlight: getCategoryHighlightInteraction(),
      },
      theme: rendererTheme,
    };

    chart.options(chartOptions);
    cleanupAnnotations = bindAnnotations({
      renderer: 'g2',
      chartType: 'bar',
      locale,
      layout: panel?.layout,
      chart,
      annotations: config.annotations,
      mapping: {
        x: 'category',
        y: 'value',
        series: hasGroupField ? 'group' : undefined,
        data,
        interval: true,
      },
      themeObject: appearance,
    });
    renderChart(chart, panel);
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
  };

  return {
    render,
    destroy,
    fit: () => chart?.forceFit(),
  };
}
