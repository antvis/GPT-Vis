import { Chart } from '@antv/g2';
import { bindAnnotations } from '../../annotation';
import { validateAnnotationTypes, type RendererAnnotation } from '../../annotation/registry';
import { getThemeObject } from '../../theme/g2';
import type { ThemeStyle, VisualizationOptions, VisualizationTheme } from '../../types';
import { getAxis, getChartVisualTokens } from '../../util';
import { resolveChartLocale } from '../../util/locale';
import { binColors, constantBin, fixedBins, normalizeBin, type HistogramBinInput } from './bins';
import { layoutZeroLabel, ZERO_LABEL_INSET } from './zero-label';

type HistogramPosition = { value: number; count: number };
type HistogramAnnotation = RendererAnnotation<HistogramPosition, 'g2', 'histogram'> & {
  threshold: number;
};

/**
 * HistogramConfig defines the configuration for rendering the histogram chart.
 */
export interface HistogramConfig {
  type?: 'histogram';
  data: number[];
  /** @deprecated Use bin with mode 'targetCount'. */
  binNumber?: number;
  /** Set a target bin count or a fixed width. Do not combine with binNumber. */
  bin?: HistogramBinInput;
  /** Color each bin by its center using increasing thresholds on the X axis. */
  binColor?: { thresholds: number[] };
  /** Display exact zeros as one count marker instead of putting them in a bin. */
  separateZero?: boolean;
  /** Numeric X references, such as a mean or quantile already computed by the caller. */
  annotations?: HistogramAnnotation[];
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
}

/**
 * HistogramInstance represents a histogram chart instance with render and destroy methods.
 */
export interface HistogramInstance {
  render: (config: HistogramConfig) => void;
  destroy: () => void;
}

/**
 * Histogram chart component using G2 5.0.
 *
 * @example
 * ```ts
 * const histogram = Histogram({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 * });
 *
 * histogram.render({
 *   type: 'histogram',
 *   data: [78, 88, 60, 100, 95],
 *   bin: { mode: 'targetCount', count: 5 },
 *   title: '成绩分布',
 *   theme: 'academy'
 * });
 *
 * histogram.destroy();
 * ```
 */
export const Histogram = (options: VisualizationOptions): HistogramInstance => {
  const { container, width, height, locale, theme: chartTheme = 'default' } = options;
  const chartLocale = resolveChartLocale(locale);
  const isChinese = chartLocale === 'zh-CN';
  const formatCount = new Intl.NumberFormat(chartLocale);
  let chart: Chart | null = null;

  /**
   * Render the histogram chart with the given configuration.
   */
  const render = (config: HistogramConfig): void => {
    const {
      data = [],
      theme = chartTheme,
      title,
      subtitle,
      axisXTitle,
      axisYTitle,
      binNumber,
      bin,
      binColor,
      separateZero = false,
      annotations,
      style: localStyle = {},
    } = config;

    if (bin !== undefined && binNumber !== undefined)
      throw new Error('Histogram bin and binNumber cannot be used together.');
    const binning = normalizeBin(bin);
    const targetCount = binning?.mode === 'targetCount' ? binning.count : binNumber;

    // Get colors from style.palette or theme defaults
    const appearance = getThemeObject('histogram', theme, localStyle);
    const { theme: rendererTheme, tokens } = appearance;
    const intervalMark = {
      minHeight: 1,
      columnWidthRatio: 1,
      inset: 0.5,
      ...appearance.mark.interval,
    };
    const colors = rendererTheme.category10 as string[];
    const samples = data.filter(Number.isFinite);
    const binSamples = separateZero ? samples.filter((sample) => sample !== 0) : samples;
    const zeroCount = samples.length - binSamples.length;
    const coloring = binColor && binColors(binColor.thresholds, colors);
    const continuous = separateZero || !!(binning || coloring || annotations?.length);
    const intervals =
      binning?.mode === 'fixedWidth'
        ? fixedBins(binSamples, binning)
        : continuous
          ? constantBin(binSamples)
          : undefined;

    const activeAnnotations = samples.length ? annotations : undefined;
    if (activeAnnotations) validateAnnotationTypes('g2', 'histogram', activeAnnotations);

    chart?.destroy();
    chart = new Chart({
      container,
      width,
      height,
      autoFit: true,
    });

    const bins = {
      animate: false,
      // Unlike interval, rect places both bin edges on a quantitative scale.
      type: continuous ? 'rect' : 'interval',
      data: intervals ?? binSamples,
      encode: {
        ...(intervals ? { x: 'x', x1: 'x1' } : { x: (d: number) => d }),
        y: 'count',
        color: () => 'all',
      },
      transform: [
        ...(intervals ? [] : [{ type: 'binX', y: 'count', thresholds: targetCount }]),
        ...(coloring ? [{ type: coloring.transform }] : []),
      ],
      style: continuous ? { minWidth: 1, ...intervalMark } : intervalMark,
      scale: {
        ...(continuous ? { x: { type: 'linear' } } : {}),
        y: {
          nice: true,
        },
        color: coloring
          ? { type: 'ordinal', domain: coloring.domain, range: coloring.range }
          : { range: colors },
      },
      tooltip: {
        items: [{ channel: 'y', name: '频数' }],
      },
    };

    const children: object[] = binSamples.length ? [bins] : [];
    if (zeroCount) {
      const zeroColor =
        tokens.colorNeutral ??
        tokens.colorTextSecondary ??
        getChartVisualTokens(rendererTheme.type).textSecondary;
      const zero = {
        data: [{ value: 0, count: zeroCount }],
        scale: {
          x: { type: 'linear', ...(binSamples.length ? {} : { domain: [-1, 1] }) },
          y: { nice: true, zero: true },
        },
        animate: false,
      };
      children.push(
        {
          ...zero,
          type: 'link',
          encode: { x: 'value', y: 'count', y1: () => 0 },
          zIndex: 1,
          style: { stroke: zeroColor, lineWidth: 5 },
          tooltip: { title: () => 'x = 0', items: [{ channel: 'y', name: '频数' }] },
        },
        {
          ...zero,
          type: 'point',
          encode: { x: 'value', y: 'count', size: 4.5 },
          zIndex: 2,
          style: {
            shape: 'circle',
            fill: zeroColor,
            stroke: rendererTheme.view?.viewFill,
            lineWidth: 1.5,
            pointerEvents: 'none',
          },
          labels: [
            {
              text: () => `${isChinese ? '零值：' : 'Zeros: '}${formatCount.format(zeroCount)}`,
              position: 'right',
              fontWeight: 600,
              pointerEvents: 'none',
              transform: [{ type: layoutZeroLabel }],
            },
          ],
          tooltip: false,
        },
      );
    }

    const chartOptions: any = {
      ...(zeroCount ? { type: 'view', children, insetTop: ZERO_LABEL_INSET } : bins),
      title: title ? { title, subtitle } : '',
      axis: getAxis({ axisXTitle, axisYTitle, chart: { type: 'histogram' } }, rendererTheme).axis,
      legend:
        coloring && binSamples.length
          ? { color: { title: isChinese ? '箱中心' : 'Bin center', showTitle: true } }
          : false,
      ...(coloring ? { interaction: { legendFilter: false } } : {}),

      theme: rendererTheme,
    };

    chart.options(chartOptions);
    bindAnnotations<HistogramPosition>({
      renderer: 'g2',
      chartType: 'histogram',
      chart,
      annotations: activeAnnotations,
      mapping: { x: 'value', y: 'count', data: [] },
      themeObject: appearance,
    });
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
