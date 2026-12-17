import { Chart } from '@antv/g2';
import { group, max, min, quantile } from '@antv/vendor/d3-array';
import { getThemeObject } from '../../theme/g2';
import type {
  ThemeStyle,
  TooltipConfig,
  VisualizationOptions,
  VisualizationTheme,
} from '../../types';
import { getAxis, getColorLegend } from '../../util';
import { getTooltipFormatter } from '../../util/number-format';

/**
 * ViolinDataItem is the type for each data item in the violin chart.
 */
export type ViolinDataItem = {
  category: string;
  value: number;
  group?: string;
};

/**
 * ViolinConfig defines the configuration for rendering the violin chart.
 */
export interface ViolinConfig {
  type?: 'violin';
  data: ViolinDataItem[];
  theme?: VisualizationTheme;
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
  style?: ThemeStyle & {
    startAtZero?: boolean;
  };
}

/**
 * ViolinInstance represents a violin chart instance with render and destroy.
 */
export interface ViolinInstance {
  render: (config: ViolinConfig) => void;
  destroy: () => void;
}

const boxChannels = { y: 'min', y1: 'q1', y2: 'q2', y3: 'q3', y4: 'max' };

/**
 * Violin chart component using G2 5.0.
 *
 * @example
 * ```ts
 * const violin = Violin({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 * });
 *
 * violin.render({
 *   type: 'violin',
 *   data: [
 *     { category: '班级A', value: 15 },
 *     { category: '班级A', value: 18 },
 *     { category: '班级A', value: 22 },
 *     { category: '班级A', value: 27 },
 *     { category: '班级A', value: 35 },
 *   ],
 *   theme: 'academy'
 * });
 *
 * violin.destroy();
 * ```
 */
export const Violin = (options: VisualizationOptions): ViolinInstance => {
  const { container, width, height, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;

  /**
   * Render the violin chart with the given configuration.
   */
  const render = (config: ViolinConfig): void => {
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
      chart.destroy();
    }

    // Get colors from style.palette or theme defaults
    const hasGroupField = (data || [])[0]?.group !== undefined;
    const appearance = getThemeObject('violin', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const boxMark = {
      shape: 'violin',
      opacity: 0.5,
      strokeOpacity: 0.5,
      ...appearance.mark.box,
    };
    const colors = rendererTheme.category10 as string[];

    const startAtZero = localStyle.startAtZero || false;
    const densityStyle = appearance.mark.density;

    const legend = getColorLegend(hasGroupField);

    // Create chart
    chart = new Chart({
      container,
      width,
      height,
      autoFit: true,
    });

    // KDE concatenates grouping fields with '-', so pass a single unambiguous key.
    const samples = data.map((datum) => ({
      ...datum,
      distributionKey: JSON.stringify([datum.category, hasGroupField ? datum.group : null]),
    }));
    const summaries = new Map(
      Array.from(
        group(samples, (d) => d.distributionKey),
        ([key, rows]) => {
          const { category, group } = rows[0];
          const values = rows.map((d) => d.value);
          return [
            key,
            {
              category,
              group,
              min: min(values),
              q1: quantile(values, 0.25),
              q2: quantile(values, 0.5),
              q3: quantile(values, 0.75),
              max: max(values),
            },
          ];
        },
      ),
    );
    // Keep the boxplot's min/max whiskers and quartiles as the source for both marks.
    const valueFormatter = getTooltipFormatter(config.tooltip, options.locale);
    const tooltip = {
      title: ({ category, group }: Pick<ViolinDataItem, 'category' | 'group'>) =>
        hasGroupField && group ? `${category} / ${group}` : category,
      items: Object.values(boxChannels).map((field) => ({ field, valueFormatter })),
    };
    const encode = {
      x: 'category',
      color: hasGroupField ? 'group' : 'category',
      ...(hasGroupField ? { series: 'group' } : {}),
    };
    const scale = { y: { nice: true }, color: { range: colors } };
    const children = [
      {
        type: 'density',
        data: {
          transform: [
            {
              type: 'kde',
              field: 'value',
              groupBy: ['distributionKey'],
              ...(!hasGroupField ? { size: 20 } : {}),
            },
            {
              type: 'map',
              callback: (d: (typeof samples)[number]) => ({
                ...d,
                ...summaries.get(d.distributionKey),
              }),
            },
          ],
        },
        encode: { ...encode, y: 'y', size: 'size' },
        scale,
        style: densityStyle,
        tooltip,
      },
      {
        type: 'box',
        data: [...summaries.values()],
        encode: { ...encode, ...boxChannels },
        scale,
        style: boxMark,
        tooltip,
      },
    ];

    // Configure chart options
    // Note: Using 'any' type due to G2's complex type system with transformations
    // This is consistent with how G2 5.0 is used elsewhere in the codebase
    const chartOptions: any = {
      animate: false,
      type: 'view',
      data: samples,
      title: title ? { title, subtitle } : '',
      axis: getAxis(
        {
          chart: { type: 'violin' },
          locale: options.locale,
          axisYFormat: config.axisYFormat,
          xValues: data.map(({ category }) => category),
          container,
          chartWidth: width,
          chartHeight: height,
          axisXTitle,
          axisYTitle,
        },
        rendererTheme,
      ).axis,
      scale: {
        y: { nice: true, zero: startAtZero },
      },
      children,
      legend: legend === false ? { color: false } : { color: { position: 'top', ...legend.color } },
      // Do not drop the move that leaves a mark and lands in empty plot space.
      interaction: { tooltip: { wait: 0 } },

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
