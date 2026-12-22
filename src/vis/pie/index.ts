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
} from '../../types';
import {
  CHART_STYLE_DEFAULTS,
  getChartAnimation,
  getChartVisualTokens,
  getColorLegend,
  getElementHoverScaleInteraction,
  getLabels,
} from '../../util';
import { getTooltipFormatter } from '../../util/number-format';

/**
 * PieDataItem is the type for each data item in the pie chart.
 */
type PieDataItem = {
  category: string;
  value: number;
};

/**
 * PieConfig defines the configuration for rendering the pie chart.
 */
export interface PieConfig {
  type?: 'pie';
  data: PieDataItem[];
  innerRadius?: number;
  label?: DataLabelConfig;
  tooltip?: TooltipConfig;
  theme?: VisualizationTheme;
  title?: string;
  subtitle?: string;
  style?: ThemeStyle;
  annotations?: RendererAnnotation<PieDataItem, 'g2', 'pie'>[];
}

/**
 * PieInstance represents a pie chart instance with render and destroy methods.
 */
export interface PieInstance {
  render: (config: PieConfig) => void;
  destroy: () => void;
}

/**
 * Pie chart component using G2 5.0.
 *
 * @example
 * ```ts
 * const pie = Pie({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 * });
 *
 * pie.render({
 *   type: 'pie',
 *   data: [
 *     { category: '分类一', value: 27 },
 *     { category: '分类二', value: 25 },
 *   ],
 *   innerRadius: 0.6,
 *   theme: 'academy'
 * });
 *
 * pie.destroy();
 * ```
 */
export const Pie = (options: VisualizationOptions): PieInstance => createPie(options);

export function createPie(options: VisualizationOptions, inPanel = false) {
  const { container, width, height, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;
  let cleanupAnnotations: (() => void) | undefined;
  let hasRendered = false;

  /**
   * Render the pie chart with the given configuration.
   */
  const render = (config: PieConfig): void => {
    const {
      data = [],
      innerRadius,
      label,
      theme = chartTheme,
      title,
      subtitle,
      style: localStyle = {},
    } = config;

    // Clean up previous chart if exists
    if (chart) {
      cleanupAnnotations?.();
      chart.destroy();
    }

    const sumValue = data.reduce((sum, item) => sum + item.value, 0);
    const formatValue = getTooltipFormatter(config.tooltip, options.locale);
    const appearance = getThemeObject('pie', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const intervalMark = {
      fillOpacity: 1,
      stroke: getChartVisualTokens(rendererTheme.type).separator,
      lineWidth: 2,
      ...appearance.mark.interval,
    };
    const colors = rendererTheme.category10 as string[];

    // Create chart
    chart = new Chart({
      container,
      width,
      height,
      autoFit: true,
    });

    // Configure chart options
    // Note: Using 'any' type due to G2's complex type system with transformations
    // This is consistent with how G2 5.0 is used elsewhere in the codebase (e.g., Radar component)
    const chartOptions: any = {
      animate: getChartAnimation(hasRendered, 'waveIn'),
      type: 'interval',
      data,
      title: title ? { title, subtitle } : '',
      encode: {
        y: 'value',
        color: 'category',
      },
      transform: [{ type: 'stackY' }],
      coordinate: {
        type: 'theta',
        innerRadius: Math.max(0, Math.min(1, innerRadius ?? 0)),
      },
      scale: {
        color: { range: colors },
      },
      legend: getColorLegend(true),
      labels: getLabels(rendererTheme, {
        type: 'pie',
        label,
        count: data.length,
        buildText:
          (formatShare) =>
          ({ category, value }: PieDataItem) => {
            const share = formatShare(sumValue ? value / sumValue : 0);
            // On narrow panels the legend already identifies each slice.
            return inPanel && typeof container !== 'string' && container.clientWidth < 380
              ? share
              : `${category}: ${share}`;
          },
        style: { annotationNativePercentage: true },
      }),
      tooltip: {
        items: [
          (d: any) => ({
            name: d.category,
            value: formatValue(d.value),
          }),
        ],
      },
      interaction: {
        tooltip: true,
        elementHighlight: { delay: CHART_STYLE_DEFAULTS.interactionDelay },
        elementHoverScale: {
          ...getElementHoverScaleInteraction(rendererTheme.type),
          shadow: false,
        },
        elementSelect: { single: true },
      },
      state: {
        active: { fillOpacity: 1 },
        inactive: { fillOpacity: 0.3 },
        selected: { fillOpacity: 1 },
      },
      style: intervalMark,

      theme: rendererTheme,
    };

    chart.options(chartOptions);
    cleanupAnnotations = bindAnnotations({
      renderer: 'g2',
      chartType: 'pie',
      locale: options.locale,
      chart,
      annotations: config.annotations,
      mapping: { x: 'category', y: 'value', data },
      themeObject: appearance,
    });
    chart.render();
    hasRendered = true;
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
    hasRendered = false;
  };

  return {
    render,
    destroy,
    fit: () => chart?.forceFit(),
  };
}
