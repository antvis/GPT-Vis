import type { Chart } from '@antv/g2';
import type { getThemeObject } from '../../theme/g2';
import type { VisualizationOptions } from '../../types';
import type { TrendDataItem } from '../../types/trend';
import type { AreaConfig } from '../../vis/area';
import type { LineConfig } from '../../vis/line';
import { getInteraction } from '../interaction';
import { formatCompactNumber } from '../number-format';
import { getAxis } from './axis';
import { bindCrosshairAxisLabels } from './crosshair-axis';
import { getLegend } from './legend';
import { panelAxis, panelColor, panelPadding, type PanelContext } from './panel';
import { getChartTitle } from './title';
import { getTooltip } from './tooltip';
import { bindCompactTooltip, compactTooltip } from './trend-tooltip';

export function getTrendView(
  type: 'line' | 'area',
  config: LineConfig | AreaConfig,
  options: VisualizationOptions,
  theme: ReturnType<typeof getThemeObject>['theme'],
  panel?: PanelContext,
) {
  const { data = [], title, subtitle, axisXTitle, axisYTitle } = config;
  const grouped = data[0]?.group !== undefined;
  const color = grouped ? { color: panelColor(data, theme.category10 as string[], panel) } : {};
  const enabled = config.tooltip !== false;
  const tooltip =
    enabled &&
    getTooltip({
      type,
      grouped,
      locale: options.locale,
      tooltip: typeof config.tooltip === 'object' ? config.tooltip : undefined,
      axisYTitle: config.compact ? undefined : axisYTitle,
    });
  if (config.compact) {
    const stacked = type === 'area' && grouped && 'stack' in config && config.stack;
    const extent = stacked || panel ? undefined : trendExtent(data);
    const domain = extent?.domain;
    const labels = typeof config.compact === 'object' && config.compact.axisLabels;
    const numeric = data.every(({ time }) => typeof time === 'number');
    return {
      tooltip,
      points: singletonPoints(data),
      bind: enabled ? bindCompactTooltip : undefined,
      baseline: domain?.[0],
      view: {
        title: '',
        axis: labels && data.length ? compactAxes(data, numeric, extent?.ticks) : false,
        legend: false,
        margin: 0,
        ...(labels ? { paddingTop: 4, paddingRight: 6 } : { padding: 4 }),
        animate: false,
        interaction: { tooltip: enabled && compactTooltip(grouped, theme.category10![0]) },
        scale: {
          ...color,
          x: panel?.x ?? (numeric ? { nice: false } : { type: 'point', padding: 0 }),
          // Stacked extents are inferred after stackY, not from individual observations.
          y: panel?.y ?? { nice: false, zero: !domain, domain },
        },
      },
    };
  }

  const axis = getAxis(
    {
      chart: { type },
      locale: options.locale,
      axisXFormat: config.axisXFormat,
      axisYFormat: config.axisYFormat,
      axisXTitle,
      axisYTitle,
      ...panelAxis(panel, data, 'time'),
      container: options.container,
      chartWidth: options.width,
      chartHeight: options.height,
    },
    theme,
  );
  return {
    tooltip,
    points: (grouped ? type === 'line' && data.length <= 36 : data.length <= 24) ? {} : undefined,
    view: {
      title: getChartTitle(title, subtitle),
      axis: axis.axis,
      ...axis.layout(),
      ...panelPadding(panel, axis.measureBottom),
      legend: getLegend({ visible: grouped && !panel?.groups }),
      scale: { ...color, y: panel?.y ?? { nice: true }, ...(panel?.x && { x: panel.x }) },
      interaction: {
        ...getInteraction(type === 'area' ? { type, grouped } : { type }),
        ...(!enabled && { tooltip: false }),
      },
    },
    bind(chart: Chart) {
      axis.bind(chart);
      return enabled ? bindCrosshairAxisLabels(chart, theme.type, axis.crosshair) : null;
    },
  };
}

/** Keep all rows through stackY, then show only observations with no line segment. */
function singletonPoints(data: TrendDataItem[]) {
  const counts = new Map<TrendDataItem['group'], number>();
  for (const { group, value } of data) {
    if (Number.isFinite(value)) counts.set(group, (counts.get(group) ?? 0) + 1);
  }
  if (![...counts.values()].includes(1)) return;
  return {
    visibility: ({ group, value }: TrendDataItem) =>
      Number.isFinite(value) && counts.get(group) === 1 ? 'visible' : 'hidden',
  };
}

function compactAxes(data: TrendDataItem[], numeric: boolean, ticks?: number[]) {
  const axis = { title: false, line: false, tick: false, labelAutoRotate: false, labelSpacing: 4 };
  const times = [...new Set(data.map((d) => d.time))];
  if (numeric) times.sort((a, b) => Number(a) - Number(b));
  const last = times.length - 1;
  const dates = times.filter((_, i) => i === 0 || i === Math.floor(last / 2) || i === last);
  return {
    x: {
      ...axis,
      grid: false,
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
      ...axis,
      gridFilter: () => true,
      tickMethod: (min: number, max: number) => ticks ?? [min, max],
      labelFormatter: (value: number, i: number) =>
        (ticks && data.find((d) => d.value === ticks[i])?.valueLabel) ?? formatCompactNumber(value),
    },
  };
}

/** Fit the padded domain, but label real observations rather than the padded limits. */
function trendExtent(data: TrendDataItem[]) {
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
