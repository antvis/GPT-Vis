import { Chart } from '@antv/g2';
import { getThemeObject } from '../../theme/g2';
import type {
  DataLabelConfig,
  ThemeStyle,
  TooltipConfig,
  VisualizationOptions,
  VisualizationTheme,
} from '../../types';
import { getAxis, getLabels } from '../../util';
import { getTooltipFormatter } from '../../util/number-format';
import { addSafe, subtractSafe } from '../../util/number-precision';

/**
 * WaterfallDataItem is the type for each data item in the waterfall chart.
 */
export type WaterfallDataItem = {
  category: string;
  value?: number;
  isIntermediateTotal?: boolean;
  isTotal?: boolean;
};

/**
 * WaterfallConfig defines the configuration for rendering the waterfall chart.
 */
export interface WaterfallConfig {
  type?: 'waterfall';
  data: WaterfallDataItem[];
  theme?: VisualizationTheme;
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
  label?: DataLabelConfig;
  style?: ThemeStyle & {
    /**
     * Custom color palette for waterfall bars.
     * Array order: [0] positive color, [1] negative color, [2] total/intermediate-total color.
     * Defaults: ['#FF4D4F', '#2EBB59', '#1783FF']
     */
    palette?: string[];
  };
}

/**
 * WaterfallInstance represents a waterfall chart instance with render/destroy.
 */
export interface WaterfallInstance {
  render: (config: WaterfallConfig) => void;
  destroy: () => void;
}

/**
 * Transform waterfall data to add __start__ and __end__ fields
 * for proper rendering of stacked intervals
 */
function transformWaterfallData(data: WaterfallDataItem[]) {
  let cumulative = 0;
  let lastIntermediateTotalEnd = 0;

  return data.map((item) => {
    const value = item.value || 0;
    let start: number;
    let end: number;

    if (item.isTotal) {
      start = 0;
      end = cumulative;
    } else if (item.isIntermediateTotal) {
      start = lastIntermediateTotalEnd;
      end = cumulative;
      lastIntermediateTotalEnd = end;
    } else {
      start = cumulative;
      end = addSafe(cumulative, value);
      cumulative = end;
    }

    return {
      ...item,
      __start__: start,
      __end__: end,
      __value__: item.isTotal
        ? cumulative
        : item.isIntermediateTotal
          ? subtractSafe(end, start)
          : value,
    };
  });
}

/**
 * Generate link data for connecting waterfall bars
 * Each link connects the end of the previous bar to the start of the current bar
 */
function generateLinkData(data: any[]) {
  return data.reduce((result: any[], current: any, index: number) => {
    if (index > 0) {
      const previous = data[index - 1];
      result.push({
        x: [previous.category, current.category],
        y: current.isTotal || current.isIntermediateTotal ? current.__end__ : current.__start__,
      });
    }
    return result;
  }, []);
}

/**
 * Waterfall chart component using G2 5.0.
 *
 * @example
 * ```ts
 * const waterfall = Waterfall({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 * });
 *
 * waterfall.render({
 *   type: 'waterfall',
 *   data: [
 *     { category: '期初利润', value: 100 },
 *     { category: '销售收入', value: 80 },
 *     { category: '运营成本', value: -50 },
 *     { category: '税费', value: -20 },
 *     { category: '总计', isTotal: true },
 *   ],
 *   theme: 'academy'
 * });
 *
 * waterfall.destroy();
 * ```
 */
export const Waterfall = (options: VisualizationOptions): WaterfallInstance => {
  const { container, width, height, locale, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;

  /**
   * Render the waterfall chart with the given configuration.
   */
  const render = (config: WaterfallConfig): void => {
    const {
      data = [],
      theme = chartTheme,
      title,
      subtitle,
      axisXTitle,
      axisYTitle,
      label,
      style: localStyle = {},
    } = config;

    // Clean up previous chart if exists
    if (chart) {
      chart.destroy();
    }

    // Get colors from style.palette or defaults
    // palette array order: [0] positive, [1] negative, [2] total
    const appearance = getThemeObject('waterfall', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const intervalMark = {
      maxWidth: 60,
      stroke: '#666',
      ...(rendererTheme.type !== 'academy' ? { radius: 4 } : {}),
      ...appearance.mark.interval,
    };
    const linkMark = {
      stroke: '#ccc',
      lineDash: [4, 2],
      lineWidth: 1,
      ...appearance.mark.link,
    };

    const [positiveColor, negativeColor, totalColor] = rendererTheme.category10 as string[];

    // Transform data to include __start__ and __end__ fields
    const transformedData = transformWaterfallData(data);

    // Generate link data for connecting lines
    const linkData = generateLinkData(transformedData);
    const valueFormatter = getTooltipFormatter(config.tooltip, locale);
    const cartesianAxis = getAxis(
      {
        chart: { type: 'waterfall', data: transformedData },
        axisYFormat: config.axisYFormat,
        locale,
        xValues: data.map(({ category }) => category),
        container,
        chartWidth: width,
        chartHeight: height,
        axisXTitle,
        axisYTitle,
      },
      rendererTheme,
    );

    // Create chart
    chart = new Chart({
      container,
      width,
      height,
      autoFit: true,
    });

    // Configure chart options
    // Note: Using 'any' type due to G2's complex type system with transformations
    // This is consistent with how G2 5.0 is used elsewhere in the codebase
    const chartOptions: any = {
      animate: false,
      type: 'view',
      data: transformedData,
      title: title ? { title, subtitle } : '',
      axis: cartesianAxis.axis,
      scale: { y: cartesianAxis.valueScale },
      children: [
        {
          type: 'interval',
          animate: false,
          data: transformedData,
          encode: {
            x: 'category',
            y: ['__start__', '__end__'],
            color: 'category',
          },
          style: {
            fill: (d: any) => {
              return d.isTotal || d.isIntermediateTotal
                ? totalColor
                : d.__value__ > 0
                  ? positiveColor
                  : negativeColor;
            },
            ...intervalMark,
          },
          labels: getLabels(rendererTheme, {
            type: 'waterfall',
            locale,
            label,
            hasExplicitLabelFill: appearance.hasExplicitLabelFill,
            style: {
              fontSize: 10,
              fontWeight: 600,
            },
            text: '__value__',
          }),
          tooltip: {
            title: (d: any) => d.category,
            items: [
              { field: '__value__', name: '数值', valueFormatter },
              { field: '__start__', name: '起始', valueFormatter },
              { field: '__end__', name: '结束', valueFormatter },
            ],
          },
        },
        {
          type: 'link',
          animate: false,
          data: linkData,
          encode: {
            x: 'x',
            y: 'y',
          },
          zIndex: -1,
          style: linkMark,
          tooltip: false,
        },
        ...cartesianAxis.referenceMarks,
      ],
      legend: false,

      theme: rendererTheme,
    };

    chart.options(chartOptions);
    chart.render();
  };

  /**
   * Destroy the chart instance and clean up resources.
   */
  const destroy = (): void => {
    if (chart) {
      chart.destroy();
      chart = null;
    }
  };

  return {
    render,
    destroy,
  };
};
