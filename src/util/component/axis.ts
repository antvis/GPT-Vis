import { measureTextWidth } from '@antv/component';
import type { AxisComponent, Chart, LinearScale, Theme } from '@antv/g2';
import type { VisualizationOptions } from '../../types';
import { resolveContainer } from '../container';
import type { MiniMode } from '../mini';
import { getAxisFormatter, resolveNumberFormatter } from '../number-format';
import { CHART_FONT_FAMILY } from '../tokens';

type CartesianAxisOptions = {
  chart?: AxisChart;
  container?: VisualizationOptions['container'];
  chartWidth?: number;
  chartHeight?: number;
  xValues?: unknown[];
  axisXTitle?: string | false;
  axisYTitle?: string | false;
  axisXFormat?: string;
  axisYFormat?: string;
  locale?: string;
  maxRotatedLabelWidth?: number;
};

type TimeAxisOptions = CartesianAxisOptions & {
  chart: { type: 'line' | 'area' };
  mini: MiniMode;
  data: readonly { time: string | number; value: number }[];
  extent?: ReturnType<typeof getPaddedExtent>;
};

type BulletAxisOptions = CartesianAxisOptions & {
  chart: Extract<AxisChart, { type: 'bullet' }>;
  mini: MiniMode;
};

type MiniAxisOptions = TimeAxisOptions | BulletAxisOptions;

type IntervalAxisChart = {
  type: 'bar' | 'column' | 'waterfall';
  data: readonly { category: string; value?: number; __start__?: number; __end__?: number }[];
  stacked?: boolean;
  labels?: boolean;
  sharedScale?: SharedNumericScale;
};
export type SharedNumericScale = {
  domain: [number, number];
  domainMin?: never;
  domainMax?: never;
  nice: false;
  tickCount: number;
};
type AxisChart =
  | IntervalAxisChart
  | { type: 'line' | 'area' | 'boxplot' | 'violin' | 'dual-axes' | 'histogram' }
  | { type: 'bullet'; transposed: boolean; values: readonly number[] }
  | { type: 'scatter'; categories?: string[] };
type CategoryRules = {
  transposed?: boolean;
  preferHorizontal?: boolean;
  xTicksAtEdges?: boolean;
};
type AxisRules = CategoryRules & {
  xType?: 'number' | 'category';
  value?: {
    scale: Pick<LinearScale, 'nice' | 'tickCount' | 'domainMin' | 'domainMax'>;
    zeroLine: boolean;
  };
};

const DEFAULT_MARGIN_RIGHT = 16;
const MAX_DIAGONAL_MARGIN_RIGHT = 64;
// Conservative space budget before G2 resolves the actual plot (not a component default).
const AXIS_HORIZONTAL_PADDING = 96;

type CategoryLayout = { angle: 0 | 45 | 90; textWidth: number; marginRight?: number };
type CategoryLayoutOptions = CategoryRules & {
  width: number;
  height: number;
  labelCount: number;
  fullWidth: number;
  fontSize: number;
};
type GridTick = { label: string };

type RadarAxisOptions = {
  positions: number;
  align: boolean;
  /** Raw [min, max] of each axis, including zero. */
  extents?: readonly (readonly [number, number])[];
  axisYFormat?: string;
  locale?: string;
};

type MatrixAxisOptions = Pick<
  CartesianAxisOptions,
  'container' | 'chartWidth' | 'axisXTitle' | 'axisYTitle'
> & { rows: ReadonlySet<string>; columnCount: number };

export function getAxis(
  options: MatrixAxisOptions,
  theme?: Theme,
): ReturnType<typeof getMatrixAxis>;
export function getAxis(options: RadarAxisOptions, theme?: Theme): ReturnType<typeof getRadarAxis>;
export function getAxis(
  options: TimeAxisOptions,
  theme?: Theme,
): ReturnType<typeof getMiniTimeAxis> | ReturnType<typeof getCartesianAxis>;
export function getAxis(
  options: BulletAxisOptions,
  theme?: Theme,
): ReturnType<typeof getMiniBulletAxis> | ReturnType<typeof getCartesianAxis>;
export function getAxis(
  options: CartesianAxisOptions,
  theme?: Theme,
): ReturnType<typeof getCartesianAxis>;
export function getAxis(
  options: CartesianAxisOptions | MiniAxisOptions | RadarAxisOptions | MatrixAxisOptions,
  theme: Theme = {},
) {
  if ('rows' in options) return getMatrixAxis(options, theme);
  if ('mini' in options && options.mini.enabled) {
    return isBulletAxis(options)
      ? getMiniBulletAxis(options, theme)
      : getMiniTimeAxis(options, theme);
  }
  return 'positions' in options ? getRadarAxis(options, theme) : getCartesianAxis(options, theme);
}

function isBulletAxis(options: MiniAxisOptions): options is BulletAxisOptions {
  return options.chart.type === 'bullet';
}

function miniAxes(options: MiniAxisOptions, theme: Theme) {
  const bullet = isBulletAxis(options);
  // G2 measures the positional theme but renders the channel theme. With no outer
  // margin, both passes need the same title spacing and font size.
  function channel(key: 'x' | 'y', title: string | false = false) {
    const style = key === 'x' ? theme.axisX : theme.axisY;
    return {
      label: true,
      title,
      line: false,
      tick: false,
      ...((key === 'x' || bullet) && { grid: false }),
      ...((key === 'x' || !bullet) && { labelSpacing: bullet ? 10 : 4 }),
      ...(title && { titleSpacing: style?.titleSpacing, titleFontSize: style?.titleFontSize }),
    };
  }
  const x = channel('x', options.axisXTitle);
  const y = channel('y', options.axisYTitle);
  const transposed = bullet && options.chart.transposed;
  const left = transposed ? x : y;
  const edge = bullet ? 2 : 4;
  // Vertical value labels straddle the plot endpoints. Time scales with a padded
  // domain already leave room for the extrema inside the plot.
  const endGap =
    !transposed && (bullet || !options.extent)
      ? Math.ceil(Number(theme.axisY?.labelFontSize ?? 12) / 2) + 2
      : edge;
  return {
    x,
    y,
    layout: () => ({
      ...(left.title && { marginLeft: 6 }),
      paddingLeft: 'auto',
      paddingRight: !bullet ? 6 : edge,
      paddingTop: endGap,
      paddingBottom: 'auto',
    }),
  };
}

function getMiniBulletAxis(options: BulletAxisOptions, theme: Theme) {
  // Preserve the regular bullet domain and zero line.
  const { axis, valueScale, referenceMarks } = getCartesianAxis(options, theme);
  const { x, y, layout } = miniAxes(options, theme);
  return {
    axis: {
      x: { ...axis.x, ...x },
      y: { ...axis.y, ...y },
    },
    valueScale: { ...valueScale, nice: false, tickCount: 3 },
    referenceMarks,
    layout,
  };
}

function getMiniTimeAxis(options: TimeAxisOptions, theme: Theme) {
  const { data, extent } = options;
  const { x, y, layout } = miniAxes(options, theme);
  const labels = data.length > 0 && sparseTimeLabels(options);
  return {
    axis: labels && {
      x: { ...labels.x, ...x },
      y: { ...labels.y, ...y },
    },
    timeScale: data.every(({ time }) => typeof time === 'number')
      ? { nice: false }
      : { type: 'point', padding: 0 },
    valueScale: { nice: false, zero: !extent, domain: extent?.domain },
    layout: labels ? layout : () => ({ padding: 4 }),
    bind: undefined,
    crosshair: undefined,
    measureBottom: undefined,
  };
}

function sparseTimeLabels({ data, axisXFormat, axisYFormat, locale, extent }: TimeAxisOptions) {
  const ticks = extent?.ticks;
  const formatY = getAxisFormatter(axisYFormat, locale);
  const times = [...new Set(data.map((d) => d.time))];
  if (times.every((time): time is number => typeof time === 'number')) times.sort((a, b) => a - b);
  const last = times.length - 1;
  const dates = times.filter((_, i) => i === 0 || i === Math.floor(last / 2) || i === last);
  return {
    x: {
      labelAutoRotate: false,
      labelFormatter: resolveNumberFormatter(axisXFormat),
      tickMethod: () => dates,
      labelTextAlign: (_: unknown, i: number) =>
        dates.length === 1
          ? 'center'
          : i === 0
            ? 'left'
            : i === dates.length - 1
              ? 'right'
              : 'center',
    },
    y: {
      labelAutoRotate: false,
      gridFilter: () => true,
      tickMethod: (min: number, max: number) => ticks ?? [min, max],
      labelFormatter: (value: number, i: number) => formatY(value, i, ticks),
    },
  };
}

function getMatrixAxis(options: MatrixAxisOptions, theme: Theme) {
  const { rows, columnCount, axisXTitle, axisYTitle } = options;
  const containerWidth = () => getCartesianSize(options).width;
  const yAxis = { ...theme.axis, ...theme.axisY };
  const font = {
    fontFamily: yAxis.labelFontFamily ?? CHART_FONT_FAMILY,
    fontSize: yAxis.labelFontSize ?? 12,
    fontWeight: yAxis.labelFontWeight,
  };
  let longestRow: number | undefined;
  const rowWidth = () => Math.max(32, Math.min(140, containerWidth() * 0.26));
  const columnWidth = () => {
    if (longestRow === undefined) {
      longestRow = 0;
      for (const row of rows) longestRow = Math.max(longestRow, measureTextWidth(row, font));
    }
    const titleWidth = axisYTitle ? (yAxis.titleFontSize ?? 12) + (yAxis.titleSpacing ?? 16) : 0;
    // Reserve G2's horizontal margins, ticks and axis-label gap before measuring a column slot.
    const gutter = Math.min(longestRow, rowWidth()) + titleWidth + 40;
    return Math.max(16, (containerWidth() - gutter) / Math.max(1, columnCount) - 4);
  };
  const labels = {
    grid: false,
    labelAutoRotate: false,
    labelWordWrap: true,
    labelTextOverflow: '…',
    transform: [{ type: 'hide' }],
  };
  const axis = {
    x: {
      ...labels,
      title: axisXTitle || false,
      labelWordWrapWidth: columnWidth,
      labelMaxLines: 2,
      labelTextAlign: 'center',
    },
    y: { ...labels, title: axisYTitle || false, labelWordWrapWidth: rowWidth, labelMaxLines: 1 },
  };
  return { axis };
}

function getRadarAxis(
  { positions, align, extents = [], axisYFormat, locale }: RadarAxisOptions,
  theme: Theme,
) {
  // Without negative values, zero is the center of every axis.
  const signed = extents.some(([min]) => min < 0);
  const axis = Object.fromEntries(
    Array.from({ length: positions }, (_, index) => {
      const labelFormatter = getAxisFormatter(axisYFormat, locale);
      const [min, max] = extents[index] ?? [0, 0];
      const zeroRing = align && index === 1 && min < 0 && max > 0;
      return [
        index === 0 ? 'position' : `position${index}`,
        {
          label: !align || index === 0,
          labelFormatter,
          tickFilter: (_: unknown, tick: number) => index === 0 || tick !== 0,
          grid: index === 0,
          ...theme.axis,
          ...(signed && !align && getSignedRadarLabels(index)),
          ...(zeroRing && getZeroRing(theme)),
        },
      ];
    }),
  );
  return { axis };
}

/**
 * With independent scales the center is another value on each axis, so it gets no label. An axis
 * with negative values keeps the labels that tell its range: zero, the outer end and, if there is
 * room for it, the lowest value next to the center.
 */
function getSignedRadarLabels(index: number) {
  const keep = (_: unknown, tick: number, ticks: readonly unknown[]) => {
    const zero = ticks.findIndex((value) => Number(value) === 0);
    if (tick === 0) return false;
    return zero < 1 || tick === zero || tick === ticks.length - 1 || (tick === 1 && zero > 2);
  };
  // The first axis also draws the grid, so it keeps its ticks.
  return index === 0 ? { labelFilter: keep } : { tickFilter: keep };
}

/**
 * The zero line of a shared radar scale. G2 styles all rings of one grid alike, so the second axis
 * draws this ring as its own grid. It is no data mark: it has no legend item and no tooltip.
 */
function getZeroRing(theme: Theme) {
  const { stroke, strokeOpacity, lineWidth, lineDash } = getZeroLine(theme).style;
  return {
    // A grid needs two rings. The first tick is the center, where a ring has no size.
    tickFilter: (value: unknown, tick: number) => tick === 0 || Number(value) === 0,
    // The radar styles of the G2 theme take precedence over plain axis options.
    important: {
      grid: true,
      gridStroke: stroke,
      gridStrokeOpacity: strokeOpacity,
      gridLineWidth: lineWidth,
      gridLineDash: lineDash,
    },
  };
}

/** GPT-Vis policy only; component handles text truncation and overlap hiding. */
function getCartesianAxis(options: CartesianAxisOptions, theme: Theme) {
  const { value, xType, ...rules } = getAxisRules(options.chart);
  const { axisXTitle, axisYTitle, xValues = [] } = options;
  const numericX =
    xType === undefined
      ? xValues.length > 0 &&
        xValues.every((value) => typeof value === 'number' && Number.isFinite(value))
      : xType === 'number';
  const numericLabels = {
    labelAutoRotate: false,
    transform: [{ type: 'hide' }],
  };
  const horizontalNumericLabels = {
    labelTextAlign: (_datum: unknown, index: number, ticks?: unknown[]) =>
      !ticks || ticks.length === 1
        ? 'center'
        : index === 0
          ? 'left'
          : index === ticks.length - 1
            ? 'right'
            : 'center',
  };
  const category = numericX ? undefined : createCategoryAxis({ ...options, ...rules }, theme);
  const yCategories = options.chart?.type === 'scatter' && options.chart.categories;
  const categoryY =
    yCategories &&
    createCategoryAxis({ ...options, xValues: yCategories, transposed: true }, theme, 'y');
  // Numeric time coordinates (e.g. 2024) are not measures. Keep G2's native ticks by default.
  const timeAxis = options.chart?.type === 'line' || options.chart?.type === 'area';
  const formatX = timeAxis
    ? resolveNumberFormatter(options.axisXFormat)
    : getAxisFormatter(options.axisXFormat, options.locale);
  const gridFilter = theme.axisY?.gridFilter ?? theme.axis?.gridFilter;
  const formatY = getAxisFormatter(options.axisYFormat, options.locale);
  const axis: Record<'x' | 'y', AxisComponent> = {
    x: {
      title: axisXTitle || false,
      ...(category?.labels ?? {
        ...numericLabels,
        ...horizontalNumericLabels,
        ...(formatX && { labelFormatter: formatX }),
      }),
      ...(categoryY ? { grid: theme.axisY?.grid ?? true } : {}),
      ...(options.chart?.type === 'bullet' ? { tick: false, line: false } : {}),
    },
    y: {
      title: axisYTitle || false,
      ...(categoryY
        ? { ...categoryY.labels, grid: false }
        : { ...numericLabels, labelFormatter: formatY }),
      ...(rules.transposed ? horizontalNumericLabels : {}),
      ...(options.chart?.type === 'bullet' ? { grid: false } : {}),
      ...(value?.zeroLine
        ? {
            gridFilter: (tick: GridTick, index: number, ticks: GridTick[]) =>
              tick.label !== formatY(0) && (gridFilter?.(tick, index, ticks) ?? true),
          }
        : {}),
    },
  };
  const layout = category?.layout ?? (() => ({ marginRight: undefined }));
  return {
    axis,
    // A dual-axis series owns its tick precision; its crosshair reuses this formatter.
    seriesAxis(
      series: { type: 'column' | 'line'; axisYTitle?: string; axisYFormat?: string },
      color: string,
    ) {
      return {
        ...axis.y,
        title: series.axisYTitle || false,
        titleFill: color,
        titleFontWeight: 500,
        ...(series.type === 'line' && { position: 'right', grid: false }),
        ...theme.axis,
        labelFormatter: getAxisFormatter(series.axisYFormat, options.locale),
      };
    },
    crosshair: { formatX: numericX ? formatX : undefined, formatY },
    timeScale: undefined,
    valueScale: value?.scale,
    referenceMarks: value?.zeroLine ? [getZeroLine(theme)] : [],
    measureBottom: category?.measureBottom,
    layout,
    bind(chart: Chart) {
      chart.on('beforechangesize', () => chart.attr('marginRight', layout().marginRight));
    },
  };
}

function getAxisRules(chart?: AxisChart): AxisRules {
  switch (chart?.type) {
    case 'bullet': {
      let min = 0;
      let max = 0;
      for (const value of chart.values) {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
      return {
        xType: 'category',
        transposed: chart.transposed,
        value: {
          scale: { nice: true, tickCount: 5, domainMin: min, domainMax: min === max ? 1 : max },
          zeroLine: min < 0 && max > 0,
        },
      };
    }
    case 'bar':
    case 'column':
    case 'waterfall':
      return {
        xType: 'category',
        transposed: chart.type === 'bar',
        value: getIntervalValueAxis(chart),
      };
    case 'line':
      return { preferHorizontal: true };
    case 'area':
      return { preferHorizontal: true, xTicksAtEdges: true };
    case 'boxplot':
    case 'violin':
    case 'dual-axes':
      return { xType: 'category' };
    case 'scatter':
    case 'histogram':
      return { xType: 'number' };
    default:
      return {};
  }
}

/** Fit a padded domain while keeping tick labels at the observed extrema. */
export function getPaddedExtent(data: readonly { value: number }[]) {
  let min = Infinity;
  let max = -Infinity;
  for (const { value } of data) {
    if (!Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  if (min > max) return;
  const span = max - min;
  const gap = span ? span / 10 : Math.abs(min) * 0.01 || 1;
  return { domain: [min - gap, max + gap], ticks: span ? [min, max] : [min] };
}

export function getIntervalExtent({ type, data, stacked }: IntervalAxisChart): [number, number] {
  const waterfall = type === 'waterfall';
  let min = 0;
  let max = 0;
  const stacks = new Map<string, { negative: number; positive: number }>();
  for (const row of data) {
    if (waterfall) {
      min = Math.min(min, row.__start__ ?? 0, row.__end__ ?? 0);
      max = Math.max(max, row.__start__ ?? 0, row.__end__ ?? 0);
    } else if (Number.isFinite(row.value)) {
      const value = row.value!;
      if (stacked) {
        const sum = stacks.get(row.category) ?? { negative: 0, positive: 0 };
        if (value < 0) sum.negative += value;
        else sum.positive += value;
        stacks.set(row.category, sum);
        min = Math.min(min, sum.negative);
        max = Math.max(max, sum.positive);
      } else {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    }
  }
  return [min, max];
}

function getIntervalValueAxis(chart: IntervalAxisChart) {
  const { type, labels = true, sharedScale } = chart;
  const [min, max] = sharedScale?.domain ?? getIntervalExtent(chart);
  const zeroLine = min < 0 && max > 0;
  if (sharedScale) return { scale: sharedScale, zeroLine };
  if (!labels || min === max) return { scale: { nice: true }, zeroLine };
  const headroom = (max - min) * (type === 'bar' ? 0.16 : 0.14);
  return {
    scale: {
      nice: true,
      domainMin: min < 0 ? min - headroom : min,
      domainMax: max > 0 ? max + headroom : max,
    },
    zeroLine,
  };
}

function getZeroLine(theme: Theme) {
  return {
    type: 'lineY',
    data: [0],
    encode: { y: (value: number) => value },
    style: {
      stroke: theme.axis?.labelFill ?? theme.label?.fill,
      strokeOpacity: 0.7,
      lineWidth: 1,
      lineDash: [],
      pointerEvents: 'none',
    },
    zIndex: -1,
    tooltip: false,
  };
}

/** Supply one policy to both G2's size measurement and component's final rendering. */
function createCategoryAxis(
  options: CartesianAxisOptions & CategoryRules,
  theme: Theme,
  channel: 'x' | 'y' = 'x',
) {
  const { xValues = [], transposed, preferHorizontal } = options;
  const labels = [...new Set(xValues.map((value) => String(value ?? '')))];
  const font = {
    fontSize: 12,
    fontFamily: CHART_FONT_FAMILY,
    ...theme.axis,
    ...(channel === 'x' ? theme.axisX : theme.axisY),
  };
  const labelFont = {
    fontSize: font.labelFontSize ?? font.fontSize,
    fontFamily: font.labelFontFamily ?? font.fontFamily,
    fontWeight: font.labelFontWeight,
    fontStyle: font.labelFontStyle,
  };
  // Recompute during G2 measurement/render so autoFit uses the current container.
  const getSize = () => getCartesianSize(options);
  // Text and typography are fixed for this render; only container size changes.
  let fullWidth: number | undefined;
  const categoryLayout = (): CategoryLayout => {
    // measureTextWidth already caches individual text/font measurements in component.
    fullWidth ??= labels.reduce(
      (max, label) => Math.max(max, measureTextWidth(label, labelFont)),
      0,
    );
    const layout = getCategoryLayout({
      ...getSize(),
      transposed,
      preferHorizontal,
      xTicksAtEdges: options.xTicksAtEdges,
      labelCount: labels.length,
      fullWidth,
      fontSize: Number(labelFont.fontSize),
    });
    if (layout.angle && options.maxRotatedLabelWidth) {
      layout.textWidth = Math.min(layout.textWidth, options.maxRotatedLabelWidth);
    }
    return layout;
  };
  const categoryLabels: AxisComponent = {
    // Explicit rotation also prevents G2's measurement pass forcing 0°/90°.
    labelAutoRotate: false,
    labelTransform: () => `rotate(${categoryLayout().angle})`,
    labelWordWrap: true,
    labelWordWrapWidth: () => categoryLayout().textWidth,
    labelMaxLines: 1,
    labelTextOverflow: '…',
    transform: [{ type: 'hide' }],
  };
  if (preferHorizontal && !transposed) {
    categoryLabels.labelTextAlign = (
      datum: { value: number; label: string },
      index: number,
      ticks?: unknown[],
    ) => {
      const layout = categoryLayout();
      if (layout.angle !== 0) return 'start';
      if (!ticks || ticks.length <= 1 || (index !== 0 && index !== ticks.length - 1))
        return 'center';
      // Component supplies normalized tick positions. Keep band labels
      // centered unless their text may cross the canvas's default margin.
      const edge = index === 0 ? datum.value : 1 - datum.value;
      const available =
        Math.max(12, getSize().width - AXIS_HORIZONTAL_PADDING) * edge + DEFAULT_MARGIN_RIGHT;
      const text = String(datum.label);
      const textWidth = Math.min(measureTextWidth(text, labelFont), layout.textWidth);
      return textWidth / 2 <= available ? 'center' : index === 0 ? 'left' : 'right';
    };
  }
  return {
    labels: categoryLabels,
    measureBottom() {
      const { angle, textWidth } = categoryLayout();
      const width = Math.min(fullWidth ?? 0, textWidth);
      const height = Number(labelFont.fontSize);
      const label = angle === 90 ? width : angle === 45 ? (width + height) / Math.SQRT2 : height;
      const title = options.axisXTitle
        ? Number(font.titleSpacing ?? 16) + Number(font.titleFontSize ?? 12)
        : 0;
      return Math.ceil(
        Number(font.tickLength ?? 3) + Number(font.labelSpacing ?? 6) + label + title,
      );
    },
    layout: () => ({ marginRight: categoryLayout().marginRight }),
  };
}

export function getCartesianSize({ container, chartWidth, chartHeight }: CartesianAxisOptions) {
  const element =
    typeof container === 'string'
      ? typeof document === 'undefined'
        ? null
        : resolveContainer(container)
      : container;
  return {
    width: element?.clientWidth || chartWidth || 640,
    height: element?.clientHeight || chartHeight || 400,
  };
}

/** Decide angle and text budget before G2 measures the axis; component hides remaining overlaps. */
function getCategoryLayout({
  width,
  height,
  transposed,
  preferHorizontal,
  xTicksAtEdges,
  labelCount,
  fullWidth,
  fontSize,
}: CategoryLayoutOptions): CategoryLayout {
  if (transposed) return { angle: 0, textWidth: Math.max(24, Math.min(120, width * 0.3)) };

  const limit = Math.max(24, Math.min(160, height * 0.5));
  if (labelCount <= 1) return { angle: 0, textWidth: limit };

  const slot = Math.max(12, (width - AXIS_HORIZONTAL_PADDING) / labelCount - 6);
  if (preferHorizontal) {
    if (fullWidth <= fontSize * 3 || fullWidth <= slot) return { angle: 0, textWidth: limit };
    const marginRight = getDiagonalMarginRight(
      width,
      fullWidth,
      fontSize,
      labelCount,
      xTicksAtEdges,
    );
    if (marginRight > MAX_DIAGONAL_MARGIN_RIGHT) return { angle: 90, textWidth: limit };
    const fitsDiagonal =
      fullWidth <= slot * Math.SQRT2 &&
      fullWidth <= limit &&
      (fullWidth + fontSize) / Math.SQRT2 <= height * 0.25;
    return {
      angle: fitsDiagonal ? 45 : 0,
      textWidth: fitsDiagonal ? fullWidth + 1 : limit,
      marginRight: fitsDiagonal ? marginRight : undefined,
    };
  }

  const longest = Math.min(limit, fullWidth);
  if (longest <= fontSize * 6 || longest <= slot) return { angle: 0, textWidth: limit };

  // Keep text attached to its tick. The last band leaves only half a slot at the edge.
  const diagonalWidth = Math.min(limit, slot / Math.SQRT2);
  return diagonalWidth >= Math.min(longest, fontSize * 3)
    ? { angle: 45, textWidth: diagonalWidth }
    : { angle: 90, textWidth: limit };
}

/** Reserve diagonal overhang without moving labels away from their ticks. */
function getDiagonalMarginRight(
  width: number,
  textWidth: number,
  fontSize: number,
  labelCount: number,
  ticksAtEdges = false,
): number {
  const projection = (textWidth + fontSize / 2) / Math.SQRT2;
  const edgeFraction = ticksAtEdges ? 0 : 1 / (2 * labelCount);
  // Increasing the margin also shrinks the last band's half-slot. Solve for
  // total right margin, including a 4px gap; point scales have no half-slot.
  return Math.max(
    DEFAULT_MARGIN_RIGHT,
    Math.ceil(
      (projection + 4 - (width - AXIS_HORIZONTAL_PADDING + DEFAULT_MARGIN_RIGHT) * edgeFraction) /
        (1 - edgeFraction),
    ),
  );
}
