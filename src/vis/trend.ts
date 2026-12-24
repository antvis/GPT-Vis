import type { Chart } from '@antv/g2';
import type { getThemeObject } from '../theme/g2';
import type { VisualizationOptions } from '../types';
import type { TrendConfig, TrendDataItem } from '../types/trend';
import {
  bindSeriesInteraction,
  getAxis,
  getChartTitle,
  getCompact,
  getInteraction,
  getLegend,
  getTooltip,
  panelAxis,
  panelColor,
  panelPadding,
  type PanelContext,
} from '../util';

/** Line and area share the time/value encoding, series scales and point selection. */
export function prepareTrend(
  chart: { type: 'line' } | { type: 'area'; stack: boolean },
  config: TrendConfig,
  options: VisualizationOptions,
  theme: ReturnType<typeof getThemeObject>['theme'],
  panel?: PanelContext,
) {
  const { data = [], axisXTitle, axisYTitle, axisXFormat, axisYFormat } = config;
  const compact = getCompact(config.compact);
  const grouped = data[0]?.group !== undefined;
  const stacked = chart.type === 'area' && chart.stack && grouped;
  const colors = theme.category10 as string[];
  // Stacks derive their range after stackY. A shared panel owns both domains.
  const extent = compact.enabled && !stacked && !panel ? trendExtent(data) : undefined;
  const domain = extent?.domain;
  const scale = {
    ...(grouped && { color: panelColor(data, colors, panel) }),
    y: panel?.y ?? (compact.enabled ? { nice: false, zero: !domain, domain } : { nice: true }),
    ...((panel?.x || compact.enabled) && {
      x:
        panel?.x ??
        (data.every(({ time }) => typeof time === 'number')
          ? { nice: false }
          : { type: 'point', padding: 0 }),
    }),
  };
  const axis = getAxis(
    {
      chart,
      compact,
      data,
      ticks: extent?.ticks,
      axisXTitle,
      axisYTitle,
      axisXFormat,
      axisYFormat,
      locale: options.locale,
      ...panelAxis(panel, data, 'time'),
      container: options.container,
      chartWidth: options.width,
      chartHeight: options.height,
    },
    theme,
  );
  const legend = getLegend({ visible: grouped && !panel?.groups, legend: config.legend, compact });
  const showTooltip = config.tooltip !== false;
  const tooltip =
    showTooltip &&
    getTooltip({
      type: chart.type,
      grouped,
      compact,
      locale: options.locale,
      tooltip: typeof config.tooltip === 'object' ? config.tooltip : undefined,
      axisYTitle,
    });
  const showPoints = grouped ? chart.type === 'line' && data.length <= 36 : data.length <= 24;
  return {
    compact,
    grouped,
    stacked,
    encode: { x: 'time', y: 'value', ...(grouped && { color: 'group' }) },
    baseline: domain?.[0],
    points: compact.enabled ? singletonPoints(data) : showPoints ? {} : undefined,
    tooltip,
    view: {
      ...compact.layout,
      title: getChartTitle(config.title, config.subtitle, compact),
      axis: axis.axis,
      ...axis.layout(),
      ...(!compact.enabled && panelPadding(panel, axis.measureBottom)),
      ...(compact.enabled && legend && { paddingTop: 'auto' }),
      legend,
      scale,
      interaction: getInteraction({
        type: chart.type,
        grouped,
        compact,
        color: colors[0],
        tooltip: showTooltip,
      }),
    },
    bind(instance: Chart) {
      axis.bind?.(instance);
      return showTooltip
        ? bindSeriesInteraction(instance, compact, theme.type, axis.crosshair)
        : null;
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
