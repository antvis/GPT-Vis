import type { BinX, Chart } from '@antv/g2';
import { bisector } from '@antv/vendor/d3-array';
import { bindAnnotations, withAnnotationDefaults } from '../../annotation';
import { validateAnnotationTypes, type RendererAnnotation } from '../../annotation/registry';
import { getThemeObject } from '../../theme/g2';
import type {
  ThemeStyle,
  TooltipConfig,
  VisualizationOptions,
  VisualizationTheme,
} from '../../types';
import {
  createChart,
  getAxis,
  getChartTitle,
  getChartVisualTokens,
  getInteraction,
  getLabels,
  getLegend,
  getTooltip,
} from '../../util';

type HistogramPosition = { value: number; count: number };
type RegisteredAnnotation = RendererAnnotation<HistogramPosition, 'g2', 'histogram'>;
type HistogramAnnotation =
  | Exclude<RegisteredAnnotation, { type: 'thresholdX' }>
  | (Extract<RegisteredAnnotation, { type: 'thresholdX' }> & { threshold: number });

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
  /** Numeric X references or paths using the value and count axes. */
  annotations?: HistogramAnnotation[];
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  axisXFormat?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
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
    chart = createChart({ container, width, height });

    const tooltip = getTooltip({ type: 'histogram', tooltip: config.tooltip, locale });
    const bins = {
      animate: false,
      // Unlike interval, rect places both bin edges on a quantitative scale.
      type: continuous ? 'rect' : 'interval',
      // G2 matches a tooltip replay by datum fields. Bare numbers all match the first bin.
      data: intervals ?? binSamples.map((value) => ({ value })),
      encode: {
        ...(intervals ? { x: 'x', x1: 'x1' } : { x: (d: { value: number }) => d.value }),
        y: 'count',
        color: () => 'all',
      },
      transform: [
        ...(intervals ? [] : [{ type: 'binX', y: 'count', thresholds: targetCount }]),
        ...(continuous ? [] : [{ type: orderBins }]),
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
      tooltip,
    };

    const children: object[] = binSamples.length ? [bins] : [];
    const zeroLabels = zeroCount
      ? getLabels(rendererTheme, { type: 'histogram', zeroCount, locale })
      : undefined;
    if (zeroLabels) {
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
          tooltip: getTooltip({ type: 'histogram', tooltip: config.tooltip, locale, zero: true }),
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
          labels: zeroLabels.labels,
          tooltip: false,
        },
      );
    }

    const chartOptions: any = {
      ...(zeroLabels ? { type: 'view', children, insetTop: zeroLabels.insetTop } : bins),
      title: getChartTitle(title, subtitle),
      axis: getAxis(
        {
          axisXTitle,
          axisYTitle,
          axisXFormat: config.axisXFormat,
          axisYFormat: config.axisYFormat,
          locale,
          chart: { type: 'histogram' },
        },
        rendererTheme,
      ).axis,
      legend: getLegend({
        visible: !!coloring && binSamples.length > 0,
        type: 'histogram',
        locale,
      }),
      interaction: getInteraction({ type: 'histogram' }),

      theme: rendererTheme,
    };

    chart.options(chartOptions);
    bindAnnotations<HistogramPosition>({
      renderer: 'g2',
      chartType: 'histogram',
      locale,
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
    render: withAnnotationDefaults('histogram', render),
    destroy,
  };
};

type TargetCount = {
  mode: 'targetCount';
  count: number;
  width?: never;
  boundary?: never;
  step?: never;
};
type FixedWidth = {
  mode: 'fixedWidth';
  width: number;
  boundary?: number;
  count?: never;
  step?: never;
};
type LegacyFixedWidth = {
  mode?: never;
  step: number;
  boundary?: number;
  count?: never;
  width?: never;
};

type HistogramBinning = TargetCount | FixedWidth;
type HistogramBinInput = HistogramBinning | LegacyFixedWidth;

type Bin = { x: number; x1: number; count: number };

// G2 allocates the requested bin grid before discarding empty bins.
const MAX_TARGET_COUNT = 1000;

function checkFields(bin: HistogramBinInput, allowed: string[]) {
  const field = Object.keys(bin).find((key) => !allowed.includes(key));
  if (field !== undefined)
    throw new Error(
      `Histogram bin.${field} is not allowed in ${bin.mode ?? 'legacy fixed-width'} mode.`,
    );
}

function normalizeBin(bin: HistogramBinInput | undefined): HistogramBinning | undefined {
  if (bin === undefined) return undefined;
  if (!bin || typeof bin !== 'object' || Array.isArray(bin))
    throw new Error('Histogram bin must be an object.');

  switch (bin.mode) {
    case 'targetCount':
      checkFields(bin, ['mode', 'count']);
      if (!Number.isInteger(bin.count) || bin.count < 1 || bin.count > MAX_TARGET_COUNT)
        throw new Error(
          `Histogram bin.count must be an integer between 1 and ${MAX_TARGET_COUNT}.`,
        );
      return bin;
    case 'fixedWidth':
      checkFields(bin, ['mode', 'width', 'boundary']);
      return bin;
    case undefined:
      if (bin.step !== undefined) {
        checkFields(bin, ['mode', 'step', 'boundary']);
        return { mode: 'fixedWidth', width: bin.step, boundary: bin.boundary };
      }
      throw new Error('Histogram bin.mode must be targetCount or fixedWidth.');
    default:
      throw new Error('Histogram bin.mode must be targetCount or fixedWidth.');
  }
}

function decimalParts(value: number) {
  const [mantissa, exponent = '0'] = String(value).split('e');
  const [whole, fraction = ''] = mantissa.split('.');
  return { digits: whole + fraction, exponent: Number(exponent) - fraction.length };
}

function decimalPlaces(value: number) {
  return Math.max(0, -decimalParts(value).exponent);
}

function constantBin(samples: number[]): Bin[] | undefined {
  const [value] = samples;
  if (value === undefined || !samples.every((sample) => sample === value)) return;
  // Automatic binning has no width to infer when all observations are equal.
  const halfWidth = value === 0 ? 0.5 : Math.max(Math.abs(value) / 20, Number.MIN_VALUE);
  return [
    {
      x: Math.max(-Number.MAX_VALUE, value - halfWidth),
      x1: Math.min(Number.MAX_VALUE, value + halfWidth),
      count: samples.length,
    },
  ];
}

function fixedBins(samples: number[], options: FixedWidth): Bin[] {
  const { width: step, boundary = 0 } = options;
  if (!Number.isFinite(step) || step <= 0)
    throw new Error('Histogram bin.width must be a positive finite number.');
  if (!Number.isFinite(boundary))
    throw new Error('Histogram bin.boundary must be a finite number.');

  // Use a decimal integer grid when representable, so e.g. 0.3 sits on the
  // boundary for step 0.1 rather than falling into the previous bin.
  const factor = 10 ** Math.max(decimalPlaces(step), decimalPlaces(boundary));
  const units = Math.round(step * factor);
  const origin = Math.round(boundary * factor);
  const decimal = Number.isSafeInteger(units) && Number.isSafeInteger(origin);
  const offset = decimal ? (origin % units) / factor : boundary % step;
  const edge = (index: number) => {
    const position = (origin % units) + index * units;
    if (decimal && Number.isSafeInteger(position) && Number.isSafeInteger(index * units))
      return position / factor + 0;
    return offset + index * step + 0;
  };

  // Store only occupied bins, even if the observations are far apart.
  const bins = new Map<number, Bin>();
  for (const sample of samples) {
    let index = Math.floor((sample - offset) / step);
    if (sample < edge(index)) index--;
    else if (sample >= edge(index + 1)) index++;
    const x = edge(index);
    const x1 = edge(index + 1);
    if (
      !Number.isSafeInteger(index) ||
      !Number.isSafeInteger(index + 1) ||
      !Number.isFinite(x) ||
      !Number.isFinite(x1) ||
      !(x <= sample && sample < x1)
    ) {
      throw new Error('Histogram bin.width cannot represent distinct finite edges for the data.');
    }
    const bin = bins.get(index);
    if (bin) bin.count++;
    else bins.set(index, { x, x1, count: 1 });
  }
  return [...bins.values()].sort((a, b) => a.x - b.x);
}

// Intervals use a band scale, whose domain otherwise keeps the order of the samples.
const orderBins = (): ReturnType<typeof BinX> => (index, mark) => {
  const { x, x1 } = mark.encode as { x: { value: number[] }; x1: { value: number[] } };
  const edges = new Set(index.flatMap((i) => [x.value[i], x1.value[i]]));
  const domain = [...edges].sort((a, b) => a - b);
  return [index, { ...mark, scale: { ...mark.scale, x: { ...mark.scale?.x, domain } } }];
};

const bisectBin = bisector((threshold: number, [left, right]: [number, number]) => {
  const delta = threshold - (left / 2 + right / 2);
  const error = Math.max(
    Number.MIN_VALUE,
    Number.EPSILON * Math.max(Math.abs(left), Math.abs(right), Math.abs(threshold)),
  );
  if (!Number.isFinite(error) || Math.abs(delta) > error) return delta;

  // Compare decimal edges near a tie without rounding distinct thresholds together.
  const parts = [threshold, left, right].map(decimalParts);
  const commonExponent = Math.min(...parts.map(({ exponent }) => exponent));
  const [cut, start, end] = parts.map(
    ({ digits, exponent }) => BigInt(digits) * BigInt(10) ** BigInt(exponent - commonExponent),
  );
  const difference = BigInt(2) * cut - start - end;
  const zero = BigInt(0);
  return difference === zero ? 0 : difference < zero ? -1 : 1;
}).right;

function binColors(thresholds: number[], palette: string[]) {
  if (
    !Array.isArray(thresholds) ||
    !thresholds.length ||
    Array.from(thresholds).some(
      (value, i) => !Number.isFinite(value) || (i > 0 && value <= thresholds[i - 1]),
    )
  ) {
    throw new Error(
      'Histogram binColor.thresholds must be nonempty, finite and strictly increasing.',
    );
  }
  const domain = [
    `< ${thresholds[0]}`,
    ...thresholds.slice(1).map((value, i) => `[${thresholds[i]}, ${value})`),
    `>= ${thresholds.at(-1)}`,
  ];
  if (palette.length < domain.length)
    throw new Error(`Histogram binColor requires at least ${domain.length} palette colors.`);

  // Replace only the color channel after binning; raw observations never group by color.
  const transform = (): ReturnType<typeof BinX> => (index, mark) => {
    const { x, x1 } = mark.encode as { x: { value: number[] }; x1: { value: number[] } };
    const value: string[] = [];
    for (const i of index) {
      value[i] = domain[bisectBin(thresholds, [x.value[i], x1.value[i]])];
    }
    return [index, { ...mark, encode: { ...mark.encode, color: { type: 'column', value } } }];
  };
  return { domain, range: palette.slice(0, domain.length), transform };
}
