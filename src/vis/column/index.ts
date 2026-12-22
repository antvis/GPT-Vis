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
  panelAxis,
  panelColor,
  panelPadding,
  renderChart,
  type PanelContext,
} from '../../util/component/panel';
import { getTooltipFormatter } from '../../util/number-format';

/**
 * ColumnDataItem is the type for each data item in the column chart.
 */
export type ColumnDataItem = {
  category: string;
  value: number;
  group?: string;
};

/**
 * ColumnConfig defines the configuration for rendering the column chart.
 */
export interface ColumnConfig {
  type?: 'column';
  data: WithFields<ColumnDataItem>[];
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
  annotations?: RendererAnnotation<ColumnDataItem, 'g2', 'column'>[];
}

/**
 * ColumnInstance represents a column chart instance with render and destroy methods.
 */
export interface ColumnInstance {
  render: (config: ColumnConfig) => void;
  destroy: () => void;
}

/**
 * Column chart component using G2 5.0.
 *
 * @example
 * ```ts
 * const column = Column({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 * });
 *
 * column.render({
 *   type: 'column',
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
 * column.destroy();
 * ```
 */
export const Column = (options: VisualizationOptions): ColumnInstance => createColumn(options);

export function createColumn(options: VisualizationOptions, panel?: PanelContext) {
  const sharedScale = panel?.y;
  const { container, width, height, locale, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;
  let cleanupAnnotations: (() => void) | undefined;

  /**
   * Render the column chart with the given configuration.
   */
  const render = (config: ColumnConfig): void => {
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
    const share = config.annotations?.some((a) => a.type === 'pareto')
      ? { format: '.1~%' }
      : undefined;
    const formatValue = getTooltipFormatter(config.tooltip ?? share, locale);
    const cartesianAxisOptions = {
      locale,
      axisYFormat: config.axisYFormat ?? share?.format,
      ...panelAxis(panel, data, 'category'),
      axisXTitle,
      axisYTitle,
      container,
      chartWidth: width,
      chartHeight: height,
    };

    const appearance = getThemeObject('column', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const intervalMark = {
      ...(rendererTheme.type !== 'academy' && appearance.mark.interval.radius === undefined
        ? { radiusTopLeft: 4, radiusTopRight: 4 }
        : {}),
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

    const layout = { grouped: hasGroupField && group && !stack, stacked: hasGroupField && stack };
    const cartesianAxis = getAxis(
      {
        ...cartesianAxisOptions,
        chart: {
          type: 'column',
          data,
          stacked: layout.stacked,
          labels: label !== false,
          sharedScale,
        },
      },
      rendererTheme,
    );
    const scaleConfig = {
      y: cartesianAxis.valueScale,
      ...(panel?.x ? { x: panel.x } : {}),
      ...(layout.grouped && label !== false ? { x: { ...panel?.x, paddingInner: 0.44 } } : {}),
      ...(hasGroupField ? { color: panelColor(data, colors, panel) } : {}),
    };

    const interval = {
      // G2 growInY currently computes interval label bounds from the animated
      // clip path, which leaves inside labels at the axis baseline. Keep the
      // interval and its labels in sync until the upstream runtime is fixed.
      animate: false,
      type: 'interval',
      data,
      encode,
      transform,
      labels: getLabels(rendererTheme, {
        type: 'column',
        locale,
        label: share && (label === true || label === undefined) ? share : label,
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
      ...panelPadding(panel, cartesianAxis.measureBottom),
      scale: scaleConfig,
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
      chartType: 'column',
      layout: panel?.layout,
      chart,
      locale,
      formatTooltipValue: formatValue,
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
