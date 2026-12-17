import { measureTextWidth, type Continuous } from '@antv/component';
import { Chart, type G2Context, type Theme } from '@antv/g2';
import { interpolateRgb } from '@antv/vendor/d3-interpolate';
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
import { CHART_FONT_FAMILY, getLabels } from '../../util';
import { resolveContainer } from '../../util/container';
import { resolveChartLocale } from '../../util/locale';
import { formatCompactNumber, getTooltipFormatter } from '../../util/number-format';

export type HeatmapDataItem = {
  row: string;
  column: string;
  value: number | null;
  label?: string;
};

export interface HeatmapConfig {
  type?: 'heatmap';
  data: HeatmapDataItem[];
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  label?: DataLabelConfig;
  tooltip?: TooltipConfig;
  annotations?: RendererAnnotation<HeatmapDataItem, 'g2', 'heatmap'>[];
  theme?: VisualizationTheme;
  style?: ThemeStyle;
}

export interface HeatmapInstance {
  render: (config: HeatmapConfig) => void;
  destroy: () => void;
}

type HeatmapCell = HeatmapDataItem & { value: number };

const heatmapColors = {
  light: { negative: '#a82765', neutral: '#e8edf3', positive: '#1754a3' },
  dark: { negative: '#e27bad', neutral: '#31394a', positive: '#6aa9ff' },
};
const legendHandleSymbol = (x: number, y: number, r: number) => {
  const radius = 2.5;
  const top = y - r + radius;
  const bottom = y + r - radius;
  return [
    ['M', x - radius, top],
    ['A', radius, radius, 0, 0, 1, x + radius, top],
    ['L', x + radius, bottom],
    ['A', radius, radius, 0, 0, 1, x - radius, bottom],
    ['Z'],
  ];
};

function matrixAxes(
  containerWidth: () => number,
  rows: Set<string>,
  columnCount: number,
  theme: Theme,
  axisXTitle?: string,
  axisYTitle?: string,
) {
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
  return {
    x: {
      ...labels,
      title: axisXTitle || false,
      labelWordWrapWidth: columnWidth,
      labelMaxLines: 2,
      labelTextAlign: 'center',
    },
    y: { ...labels, title: axisYTitle || false, labelWordWrapWidth: rowWidth, labelMaxLines: 1 },
  };
}

/** Draw a matrix of precomputed values; missing cells never become zero-valued marks. */
export const Heatmap = (options: VisualizationOptions): HeatmapInstance => {
  const { width, height, theme: chartTheme = 'default', locale } = options;
  const container = resolveContainer(options.container);
  const isChinese = resolveChartLocale(locale) === 'zh-CN';
  let chart: Chart | null = null;
  let cleanupAnnotations: (() => void) | undefined;
  let cleanupLegend: (() => void) | undefined;

  const destroy = () => {
    cleanupLegend?.();
    cleanupLegend = undefined;
    cleanupAnnotations?.();
    cleanupAnnotations = undefined;
    chart?.destroy();
    chart = null;
  };

  const render = (config: HeatmapConfig) => {
    const {
      data = [],
      title,
      subtitle,
      axisXTitle,
      axisYTitle,
      label,
      theme = chartTheme,
      style,
    } = config;
    const rows = new Set<string>();
    const columns = new Set<string>();
    const cells: HeatmapCell[] = [];
    const selectorData: HeatmapDataItem[] = [];
    let min = 0;
    let max = 0;
    for (const cell of data) {
      if (typeof cell?.row !== 'string' || typeof cell.column !== 'string') continue;
      rows.add(cell.row);
      columns.add(cell.column);
      if (typeof cell.value !== 'number' || !Number.isFinite(cell.value)) {
        selectorData.push(cell);
        continue;
      }
      const paintedCell = { ...cell, value: cell.value };
      cells.push(paintedCell);
      selectorData.push(paintedCell);
      min = Math.min(min, cell.value);
      max = Math.max(max, cell.value);
    }

    destroy();
    chart = new Chart({ container, width, height, autoFit: true });
    const appearance = getThemeObject('heatmap', theme, style);
    const {
      theme: rendererTheme,
      hasExplicitLabelFill,
      tokens,
      palette: themePalette,
    } = appearance;
    const dark = rendererTheme.type === 'dark';
    const legendInk = rendererTheme.axisX?.labelFill;
    const defaults = heatmapColors[dark ? 'dark' : 'light'];
    const diverging = min < 0 && max > 0;
    const palette =
      themePalette ?? (rendererTheme.type === 'academy' ? rendererTheme.category10 : undefined);
    const accent = palette?.[0];
    const negative =
      tokens.colorNegative ?? (diverging ? palette?.[1] : accent) ?? defaults.negative;
    const positive =
      (diverging ? (tokens.colorPositive ?? accent) : (accent ?? tokens.colorPositive)) ??
      defaults.positive;
    const background = rendererTheme.view?.viewFill;
    // Keep zero subdued against the actual canvas, without making it a missing cell.
    const neutral =
      tokens.colorNeutral && typeof background === 'string'
        ? interpolateRgb(background, tokens.colorNeutral)(0.16)
        : defaults.neutral;
    const limit = Math.max(-min, max);
    // Equal magnitudes have the same position relative to zero on either side.
    const colorScale = diverging
      ? { domain: [-limit, 0, limit], range: [negative, neutral, positive] }
      : min < 0
        ? { domain: [min, 0], range: [negative, neutral] }
        : { domain: [0, max || 1], range: [neutral, positive] };
    const span = colorScale.domain.at(-1)! - colorScale.domain[0];
    const hoverPaint = {
      zIndex: 2,
      shadowColor: dark ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.48)',
      shadowBlur: 12,
      shadowOffsetY: 3,
    };
    const axis = matrixAxes(
      () => container.clientWidth || width || 640,
      rows,
      columns.size,
      rendererTheme,
      axisXTitle,
      axisYTitle,
    );

    chart.options({
      type: 'cell',
      animate: false,
      data: cells,
      title: title ? { title, subtitle } : '',
      // The native horizontal legend places its value indicator above the ribbon.
      marginTop: limit > 0 && !title ? 26 : undefined,
      encode: { x: 'column', y: 'row', color: 'value' },
      scale: {
        x: { type: 'band', domain: [...columns] },
        y: { type: 'band', domain: [...rows] },
        color: { type: 'linear', nice: false, ...colorScale, tickMethod: () => colorScale.domain },
      },
      axis,
      legend:
        limit > 0
          ? {
              color: {
                position: 'top',
                orientation: 'horizontal',
                layout: { justifyContent: 'flex-end' },
                title: false,
                labelFill: legendInk,
                labelFillOpacity: 1,
                labelFormatter: ({ label }: { label: number }) =>
                  formatCompactNumber(Number(label), locale),
                showHandle: true,
                handleShape: 'basic',
                handleMarkerSymbol: legendHandleSymbol,
                handleMarkerSize: 16,
                handleMarkerFill: legendInk,
                handleMarkerStroke: legendInk,
                handleMarkerStrokeOpacity: 1,
                handleMarkerLineWidth: 1,
                handleMarkerPointerEvents: 'stroke',
                handleMarkerIncreasedLineWidthForHitTesting: 16,
                handleMarkerCursor: 'ew-resize',
                showIndicator: true,
                slidable: true,
                step: Math.max(Number.MIN_VALUE, span / 256),
              },
            }
          : false,
      labels: getLabels(rendererTheme, {
        type: 'heatmap',
        locale,
        label,
        hasExplicitLabelFill,
        style: { pointerEvents: 'none' },
        buildText: (format) => (cell: HeatmapCell) => cell.label ?? format(cell.value),
      }),
      style: {
        stroke: 'none',
        lineWidth: 0,
        // Give G2 concrete base values to restore after the hover state.
        zIndex: 0,
        shadowColor: 'transparent',
        shadowBlur: 0,
        shadowOffsetY: 0,
        ...(limit > 0 && { heatmapValue: (cell: HeatmapCell) => cell.value }),
      },
      state: { active: hoverPaint },
      tooltip: {
        title: (cell: HeatmapDataItem) => `${cell.row} / ${cell.column}`,
        items: [
          {
            field: 'value',
            name: isChinese ? '数值' : 'Value',
            valueFormatter: getTooltipFormatter(config.tooltip, locale),
          },
        ],
      },
      interaction: {
        legendFilter: limit > 0,
        elementHighlight: true,
        tooltip: { series: false },
      },
      theme: rendererTheme,
    });
    cleanupAnnotations = bindAnnotations<HeatmapDataItem>({
      renderer: 'g2',
      chartType: 'heatmap',
      locale,
      chart,
      annotations: config.annotations,
      mapping: { x: 'column', y: 'row', value: 'value', data: cells, selectorData },
      themeObject: appearance,
    });
    if (limit > 0)
      cleanupLegend = bindLegendProbe(chart, container.ownerDocument, span, hoverPaint, locale);
    chart.render();
  };

  return { render, destroy };
};

type Scene = NonNullable<G2Context['canvas']>['document'];
type Cell = ReturnType<Scene['getElementsByClassName']>[number];
type Legend = Pick<
  Continuous,
  | 'showIndicator'
  | 'querySelector'
  | 'selection'
  | 'addEventListener'
  | 'removeEventListener'
  | 'getBounds'
  | 'getLocalPosition'
  | 'setLocalPosition'
>;
type HoverPaint = {
  zIndex: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetY: number;
};

/** Snap to nearby observed values rather than implying that the cursor value exists in the data. */
function sampleValue(
  values: Iterable<number>,
  value: number,
  [min, max]: readonly [number, number],
  radius: number,
) {
  if (value < min || value > max) return;
  let nearest: number | undefined;
  let distance = radius;
  for (const candidate of values) {
    if (candidate < min || candidate > max) continue;
    const delta = Math.abs(candidate - value);
    if (
      delta < distance ||
      (delta === distance && (nearest === undefined || candidate < nearest))
    ) {
      nearest = candidate;
      distance = delta;
    }
  }
  return nearest;
}

function bindLegendProbe(
  chart: Chart,
  ownerDocument: Document,
  span: number,
  paint: HoverPaint,
  locale?: string,
) {
  const scene = () => chart.getContext().canvas?.document;
  let legend: Legend | undefined;
  let cellsByValue: Map<number, Cell[]> | undefined;
  let activeValue: number | undefined;
  let dragging = false;
  const original = new Map<Cell, Record<string, unknown>>();

  const apply = (cell: Cell, style: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(style)) cell.setAttribute(key, value);
  };

  const restore = () => {
    for (const [cell, style] of original) apply(cell, style);
    original.clear();
    activeValue = undefined;
  };
  const hideIndicator = () => {
    const indicator = legend?.querySelector('.legend-indicator');
    if (indicator) indicator.style.visibility = 'hidden';
  };
  const clearProbe = () => {
    restore();
    hideIndicator();
  };
  const invalidate = () => {
    clearProbe();
    cellsByValue = undefined;
  };
  const paintHandles = () => {
    if (!legend) return;
    const scale = chart.getScaleByChannel('color');
    if (!scale) return;
    for (const [index, end] of ['start', 'end'].entries()) {
      const fill = scale.map(legend.selection[index]);
      const marker = legend.querySelector(`.legend-${end}-handle`)?.querySelector('path');
      if (typeof fill === 'string') marker?.setAttribute('fill', fill);
    }
  };
  const onSelectionChange = () => {
    invalidate();
    paintHandles();
  };
  const endDrag = () => {
    dragging = false;
    ownerDocument?.removeEventListener('pointerup', endDrag);
    ownerDocument?.removeEventListener('pointercancel', endDrag);
  };
  const startDrag = () => {
    dragging = true;
    clearProbe();
    ownerDocument?.addEventListener('pointerup', endDrag);
    ownerDocument?.addEventListener('pointercancel', endDrag);
  };

  const onSample = (event: { detail?: { value?: number } }) => {
    const value = event.detail?.value;
    if (!legend || dragging || typeof value !== 'number' || !Number.isFinite(value)) {
      clearProbe();
      return;
    }
    if (!cellsByValue) {
      cellsByValue = new Map();
      for (const cell of scene()?.getElementsByClassName('element') ?? []) {
        const value = cell.getAttribute('heatmapValue');
        if (typeof value !== 'number' || !Number.isFinite(value)) continue;
        const group = cellsByValue.get(value) ?? [];
        group.push(cell);
        cellsByValue.set(value, group);
      }
    }
    const match = sampleValue(cellsByValue.keys(), value, legend.selection, span * 0.035);
    if (match === undefined) {
      clearProbe();
      return;
    }
    if (activeValue !== match) {
      restore();
      for (const cell of cellsByValue.get(match) ?? []) {
        original.set(
          cell,
          Object.fromEntries(Object.keys(paint).map((key) => [key, cell.getAttribute(key)])),
        );
        apply(cell, paint);
      }
      activeValue = match;
    }
    // Override the continuous component's interpolated readout with the observed value.
    legend.showIndicator(match, formatCompactNumber(match, locale));
  };

  const detach = () => {
    legend?.removeEventListener('indicate', onSample);
    legend?.removeEventListener('pointerout', clearProbe);
    legend?.removeEventListener('pointerdown', startDrag, true);
    legend?.removeEventListener('valuechange', onSelectionChange);
  };
  const alignRibbon = () => {
    const ribbon = legend?.querySelector('.legend-ribbon-group');
    const layout = chart.getContext().views?.[0]?.layout;
    if (!legend || !ribbon || !layout) return;
    const { x: left = 0, width, marginRight = 0, paddingRight = 0, insetRight = 0 } = layout;
    if (width === undefined) return;
    const right = left + width;
    const plotRight = right - marginRight - paddingRight - insetRight;
    // Align the ribbon without moving its labels outside the canvas or shrinking the plot.
    const { min, max } = legend.getBounds();
    const minOffset = left - min[0];
    const maxOffset = right - max[0];
    if (minOffset > maxOffset) return;
    const offset = Math.min(Math.max(plotRight - ribbon.getBounds().max[0], minOffset), maxOffset);
    if (!Number.isFinite(offset) || Math.abs(offset) < 0.01) return;
    const [x, y, z] = legend.getLocalPosition();
    legend.setLocalPosition(x + offset, y, z);
  };
  const sync = () => {
    invalidate();
    const current = scene()?.querySelector('.legend-continuous') as Legend | null | undefined;
    if (legend !== current) {
      detach();
      legend = current ?? undefined;
      legend?.addEventListener('indicate', onSample);
      legend?.addEventListener('pointerout', clearProbe);
      legend?.addEventListener('pointerdown', startDrag, true);
      legend?.addEventListener('valuechange', onSelectionChange);
    }
    alignRibbon();
    paintHandles();
  };
  const showCellValue = (event: {
    nativeEvent?: boolean;
    data?: { data?: { value?: number } };
  }) => {
    const value = event.data?.data?.value;
    if (event.nativeEvent && typeof value === 'number')
      legend?.showIndicator(value, formatCompactNumber(value, locale));
  };

  chart.on('afterrender', sync);
  chart.on('tooltip:show', showCellValue);
  chart.on('tooltip:hide', hideIndicator);
  chart.on('plot:pointerleave', hideIndicator);
  return () => {
    endDrag();
    invalidate();
    detach();
    chart.off('afterrender', sync);
    chart.off('tooltip:show', showCellValue);
    chart.off('tooltip:hide', hideIndicator);
    chart.off('plot:pointerleave', hideIndicator);
  };
}
