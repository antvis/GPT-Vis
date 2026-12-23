import { Chart } from '@antv/g2';
import { getThemeObject } from '../../theme/g2';
import type {
  DataLabelConfig,
  ThemeStyle,
  TooltipConfig,
  VisualizationOptions,
  VisualizationTheme,
} from '../../types';
import {
  getChartTitle,
  getChartVisualTokens,
  getInteraction,
  getLabels,
  getPercentFormatter,
  getState,
  getTooltip,
  resolveChartLocale,
  subtractSafe,
} from '../../util';

/**
 * FunnelDataItem is the type for each data item in the funnel chart.
 */
export type FunnelDataItem = {
  category: string;
  value: number;
};

/**
 * FunnelConfig defines the configuration for rendering the funnel chart.
 */
export interface FunnelConfig {
  type?: 'funnel';
  data: FunnelDataItem[];
  theme?: VisualizationTheme;
  title?: string;
  subtitle?: string;
  conversionRateLabel?: string;
  label?: DataLabelConfig;
  tooltip?: TooltipConfig;
  style?: ThemeStyle;
}

/**
 * FunnelInstance represents a funnel chart instance with render and destroy methods.
 */
export interface FunnelInstance {
  render: (config: FunnelConfig) => void;
  destroy: () => void;
}

const FUNNEL_LABELS = {
  'en-US': {
    baseline: 'Baseline',
    currentValue: 'Current value',
    dropOff: 'Drop-off from previous',
    stageConversion: 'Stage conversion',
  },
  'zh-CN': {
    baseline: '基准',
    currentValue: '当前值',
    dropOff: '较上一步流失',
    stageConversion: '阶段转化率',
  },
} as const;

const formatConversionRate = getPercentFormatter({ type: 'funnel' });

/**
 * Funnel chart component using G2 5.0.
 *
 * @example
 * ```ts
 * const funnel = Funnel({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 * });
 *
 * funnel.render({
 *   type: 'funnel',
 *   data: [
 *     { category: '访问', value: 1000 },
 *     { category: '咨询', value: 600 },
 *     { category: '下单', value: 300 },
 *     { category: '成交', value: 120 },
 *   ],
 *   theme: 'academy'
 * });
 *
 * funnel.destroy();
 * ```
 */
export const Funnel = (options: VisualizationOptions): FunnelInstance => {
  const { container, width, height, locale, theme: chartTheme = 'default' } = options;
  let chart: Chart | null = null;

  /**
   * Render the funnel chart with the given configuration.
   */
  const render = (config: FunnelConfig): void => {
    const {
      data = [],
      theme = chartTheme,
      title,
      subtitle,
      conversionRateLabel,
      label,
      style: localStyle = {},
    } = config;
    const chartLocale = resolveChartLocale(locale);
    const labels = FUNNEL_LABELS[chartLocale];

    // Clean up previous chart if exists
    if (chart) {
      chart.destroy();
    }

    // Get colors from style.palette or theme defaults
    const appearance = getThemeObject('funnel', theme, localStyle);
    const { theme: rendererTheme } = appearance;
    const intervalMark = {
      shape: 'funnel',
      fillOpacity: 0.94,
      stroke: getChartVisualTokens(rendererTheme.type).separator,
      lineWidth: 2,
      ...(rendererTheme.type === 'academy' ? {} : { radius: 4 }),
      ...appearance.mark.interval,
    };
    const connectorStyle = {
      stroke: getChartVisualTokens(rendererTheme.type).axisLine,
      strokeOpacity: rendererTheme.type === 'academy' ? 1 : 0.82,
      lineWidth: rendererTheme.type === 'academy' ? 1 : 0.75,
      endMarker: false,
      connectLength1: -12,
      ...appearance.mark.connector,
    };
    const colors = rendererTheme.category10 as string[];

    const connectorMark = connectorStyle;

    const isInverted = data.length > 1 && data[0].value < data[data.length - 1].value;
    const metricsByCategory = new Map(
      data.map((item, index) => {
        const previous = data[index - 1];
        return [
          item.category,
          {
            conversion: previous
              ? formatConversionRate(previous.value, item.value)
              : labels.baseline,
            dropOff: previous ? Math.max(0, subtractSafe(previous.value, item.value)) : null,
          },
        ];
      }),
    );
    const funnelTooltip = getTooltip<FunnelDataItem>({
      tooltip: config.tooltip,
      locale: chartLocale,
      title: 'category',
      items: [
        (d) => ({ name: labels.currentValue, value: d.value }),
        (d) => ({
          name: labels.stageConversion,
          value: metricsByCategory.get(d.category)?.conversion,
        }),
        (d) => ({ name: labels.dropOff, value: metricsByCategory.get(d.category)?.dropOff }),
      ],
    });
    const funnelLabels = getLabels(rendererTheme, {
      type: 'funnel',
      data,
      inverted: isInverted,
      conversionRateLabel,
      locale,
      label,
      hasExplicitLabelFill: appearance.hasExplicitLabelFill,
    });

    // Create chart
    chart = new Chart({
      container,
      width,
      height,
      autoFit: true,
      paddingLeft: 56,
      paddingRight: 118,
    });

    // Configure chart options
    // Note: Using 'any' type due to G2's complex type system with transformations
    // This is consistent with how G2 5.0 is used elsewhere in the codebase
    const chartOptions: any = {
      animate: false,
      type: 'view',
      data,
      title: getChartTitle(title, subtitle),
      children: [
        {
          type: 'interval',
          data,
          encode: {
            x: 'category',
            y: 'value',
            color: 'category',
          },
          transform: [{ type: 'symmetryY' }],
          coordinate: { transform: [{ type: 'transpose' }] },
          scale: {
            x: { padding: 0 },
            color: { range: colors },
          },
          legend: false,
          tooltip: funnelTooltip,
          labels: funnelLabels.stages,
          style: intervalMark,
          state: getState({ type: 'funnel', theme: rendererTheme.type }),
        },
        ...(data.length > 1
          ? [
              {
                type: 'connector',
                data: [
                  {
                    startX: isInverted ? data[data.length - 1].category : data[0].category,
                    startY: isInverted ? data[0].category : data[data.length - 1].category,
                    endX: 0,
                    endY: Math.abs(data[0].value - data[data.length - 1].value) / 2,
                  },
                ],
                encode: {
                  x: 'startX',
                  x1: 'startY',
                  y: 'endX',
                  y1: 'endY',
                },
                tooltip: false,
                style: connectorMark,
                labels: funnelLabels.connector,
              },
            ]
          : []),
      ],
      axis: false,
      interaction: getInteraction({ type: 'funnel' }),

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
