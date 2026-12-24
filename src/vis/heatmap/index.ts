import type { Chart } from '@antv/g2';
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
import {
  createChart,
  getAxis,
  getCellHighlight,
  getChartTitle,
  getContinuousLegend,
  getInteraction,
  getLabels,
  getTooltip,
  resolveChartLocale,
  resolveContainer,
} from '../../util';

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
    chart = createChart({ container, width, height });
    const appearance = getThemeObject('heatmap', theme, style);
    const {
      theme: rendererTheme,
      hasExplicitLabelFill,
      tokens,
      palette: themePalette,
    } = appearance;
    const dark = rendererTheme.type === 'dark';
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
    const { legend, bindProbe } = getContinuousLegend(rendererTheme, span, locale);
    const highlight = getCellHighlight(rendererTheme.type);
    const { axis } = getAxis(
      { container, chartWidth: width, rows, columnCount: columns.size, axisXTitle, axisYTitle },
      rendererTheme,
    );

    chart.options({
      type: 'cell',
      animate: false,
      data: cells,
      title: getChartTitle(title, subtitle),
      // The native horizontal legend places its value indicator above the ribbon.
      marginTop: limit > 0 && !title ? 26 : undefined,
      encode: { x: 'column', y: 'row', color: 'value' },
      scale: {
        x: { type: 'band', domain: [...columns] },
        y: { type: 'band', domain: [...rows] },
        color: { type: 'linear', nice: false, ...colorScale, tickMethod: () => colorScale.domain },
      },
      axis,
      legend: limit > 0 ? legend : false,
      labels: getLabels(rendererTheme, {
        type: 'heatmap',
        locale,
        label,
        hasExplicitLabelFill,
        buildText: (format) => (cell: HeatmapCell) => cell.label ?? format(cell.value),
      }),
      style: {
        stroke: 'none',
        lineWidth: 0,
        ...highlight.style,
        ...(limit > 0 && { heatmapValue: (cell: HeatmapCell) => cell.value }),
      },
      state: highlight.state,
      tooltip: getTooltip({
        tooltip: config.tooltip,
        locale,
        title: (cell: HeatmapDataItem) => `${cell.row} / ${cell.column}`,
        items: [{ field: 'value', name: isChinese ? '数值' : 'Value' }],
      }),
      interaction: getInteraction({ type: 'heatmap', legendFilter: limit > 0 }),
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
      cleanupLegend = bindProbe(chart, container.ownerDocument, highlight.state.active);
    chart.render();
  };

  return { render, destroy };
};
