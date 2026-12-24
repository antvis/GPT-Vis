import type { Chart } from '@antv/g2';
import { getThemeObject } from '../../theme/g2';
import type {
  ThemeStyle,
  TooltipConfig,
  VisualizationOptions,
  VisualizationTheme,
} from '../../types';
import { createChart, getChartTitle, getInteraction, getTooltip } from '../../util';

/**
 * TreemapDataItem is the type for each data item in the treemap chart.
 */
export type TreemapDataItem = {
  name: string;
  value: number;
  children?: TreemapDataItem[];
};

/**
 * TreemapConfig defines the configuration for rendering the treemap chart.
 */
export interface TreemapConfig {
  type?: 'treemap';
  data: TreemapDataItem[];
  theme?: VisualizationTheme;
  title?: string;
  subtitle?: string;
  tooltip?: TooltipConfig;
  style?: ThemeStyle;
}

/**
 * TreemapInstance represents a treemap chart instance with render and destroy methods.
 */
export interface TreemapInstance {
  render: (config: TreemapConfig) => void;
  destroy: () => void;
}

/**
 * Treemap chart component using G2 5.0.
 *
 * @example
 * ```ts
 * const treemap = Treemap({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 * });
 *
 * treemap.render({
 *   type: 'treemap',
 *   data: [
 *     {
 *       name: 'A',
 *       value: 100,
 *       children: [
 *         { name: 'A1', value: 40 },
 *         { name: 'A2', value: 30 },
 *         { name: 'A3', value: 30 },
 *       ],
 *     },
 *     {
 *       name: 'B',
 *       value: 80,
 *       children: [
 *         { name: 'B1', value: 50 },
 *         { name: 'B2', value: 30 },
 *       ],
 *     },
 *   ],
 *   theme: 'academy'
 * });
 *
 * treemap.destroy();
 * ```
 */
export const Treemap = (options: VisualizationOptions): TreemapInstance => {
  const { container, width, height, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;

  /**
   * Render the treemap chart with the given configuration.
   */
  const render = (config: TreemapConfig): void => {
    const { data = [], theme = chartTheme, title, subtitle, style: localStyle = {} } = config;

    // Clean up previous chart if exists
    if (chart) {
      chart.destroy();
    }

    // Get colors from style.palette or theme defaults
    const appearance = getThemeObject('treemap', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const colors = rendererTheme.category10 as string[];
    const treemapStyle = appearance.mark.treemap;

    // Create chart
    chart = createChart({ container, width, height });

    // Configure chart options
    // Note: Using 'any' type due to G2's complex type system with transformations
    // This is consistent with how G2 5.0 is used elsewhere in the codebase
    const chartOptions: any = {
      animate: false,
      type: 'treemap',
      data: {
        type: 'inline',
        value: {
          name: 'root',
          children: data,
        },
      },
      title: getChartTitle(title, subtitle),
      interaction: getInteraction({ type: 'treemap' }),
      layout: {
        tile: 'treemapBinary',
        paddingInner: 2,
      },
      encode: {
        value: 'value',
      },
      style: {
        fillOpacity: 0.8,
        labelFontSize: 10,
        labelFill: rendererTheme.label!.fill,
        ...treemapStyle,
      },
      legend: false,
      tooltip: getTooltip({
        tooltip: config.tooltip,
        locale: options.locale,
        items: [
          (d: TreemapDataItem & { data?: TreemapDataItem }) => ({
            name: d.data?.name || d.name,
            value: d.data?.value ?? d.value,
          }),
        ],
      }),

      theme: rendererTheme,
      scale: {
        ...(colors.length > 0
          ? {
              color: {
                range: colors,
              },
            }
          : {}),
      },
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
