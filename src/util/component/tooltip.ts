import type { Chart } from '@antv/g2';
import type { TooltipConfig } from '../../types';
import type { CompactMode } from '../compact';
import { resolveChartLocale } from '../locale';
import { getPercentFormatter, getTooltipFormatter } from '../number-format';

type FormatValue = (value: unknown) => string;
type BaseOptions = { tooltip?: TooltipConfig; locale?: string };
type SeriesOptions = BaseOptions & {
  type: 'line' | 'area' | 'bar' | 'column';
  grouped: boolean;
  compact?: CompactMode;
  axisYTitle?: string;
};
type BoxplotOptions = BaseOptions & { type: 'boxplot' };
type MeasureOptions = BaseOptions &
  ({ type: 'heatmap' | 'waterfall' } | { type: 'histogram'; zero?: boolean });
type FieldItem = { field: string; name?: string } | { channel: string; name: string };
type RowItem<T, V> = (row: T) => { name: string; value: V; color?: string };
type Title<T> = string | ((row: T) => string | number | false);
type ItemOptions<T> = BaseOptions & {
  title?: Title<T>;
  items: (FieldItem | RowItem<T, unknown>)[];
};
type BulletMetric = { name: string; value: number; order: number };
type BulletRow = {
  category: string;
  measures: BulletMetric[];
  targets: BulletMetric[];
  ranges: { name: string; from: number; to: number }[];
};
type BulletOptions = {
  type: 'bullet';
  rows: readonly BulletRow[];
  measureColor: (name: string) => string;
  targetColor: (order: number) => string;
  ink: string;
};
type ChartOptions = BaseOptions &
  (
    | BulletOptions
    | { type: 'pie' | 'treemap' | 'word-cloud' }
    | {
        type: 'funnel';
        metrics: ReadonlyMap<string, { previous?: number; dropOff: number | null }>;
      }
    | { type: 'scatter'; category: boolean; axisXTitle?: string; axisYTitle?: string }
    | { type: 'dual-axes'; displayName: string; yField: string }
    | { type: 'radar'; fields: string[] }
    | { type: 'violin'; fields: string[]; grouped: boolean }
  );

function seriesTooltip(options: SeriesOptions, formatValue: FormatValue) {
  const key = options.type === 'line' || options.type === 'area' ? 'time' : 'category';
  const title = options.compact?.enabled ? undefined : options.axisYTitle;
  return {
    items: [
      (row: Record<string, unknown>) => ({
        name: options.grouped ? row.group : title || row[key],
        value:
          key === 'time' && typeof row.valueLabel === 'string'
            ? row.valueLabel
            : formatValue(row.value),
      }),
    ],
  };
}

function boxplotTooltip(valueFormatter: FormatValue) {
  return {
    boxItems: ['min', 'q1', 'q2', 'q3', 'max'].map((name, i) => ({
      name,
      channel: i ? `y${i}` : 'y',
      valueFormatter,
    })),
    pointItems: [{ name: 'outlier', channel: 'y', valueFormatter }],
  };
}

function bulletTooltip(options: BulletOptions, format: FormatValue) {
  // G2 expects the same number of callbacks for every row, including sparse rows.
  function slots<T>(itemsOf: (row: BulletRow) => T[], itemOf: RowItem<T, string>) {
    const count = options.rows.reduce((max, row) => Math.max(max, itemsOf(row).length), 0);
    return Array.from({ length: count }, (_, i) => (row: BulletRow) => {
      const item = itemsOf(row)[i];
      return item ? itemOf(item) : { name: '', value: '' };
    });
  }
  return {
    title: (row: BulletRow) => row.category,
    items: [
      ...slots(
        (row) => row.measures,
        ({ name, value }) => ({
          name,
          value: format(value),
          color: options.measureColor(name),
        }),
      ),
      ...slots(
        (row) => row.targets,
        ({ name, value, order }) => ({
          name,
          value: format(value),
          color: options.targetColor(order),
        }),
      ),
      ...slots(
        (row) => (row.measures.length || row.targets.length ? [] : row.ranges),
        ({ name, from, to }) => ({
          name,
          value: `${format(from)} - ${format(to)}`,
          color: options.ink,
        }),
      ),
    ],
  };
}

function measureTooltip(options: MeasureOptions, format: FormatValue) {
  const chinese = resolveChartLocale(options.locale) === 'zh-CN';
  const field = (field: string, name?: string) => ({
    field,
    ...(name && { name }),
    valueFormatter: format,
  });
  const channel = (channel: string, name: string) => ({ channel, name, valueFormatter: format });
  switch (options.type) {
    case 'heatmap':
      return {
        title: (cell: { row: string; column: string }) => `${cell.row} / ${cell.column}`,
        items: [field('value', chinese ? '数值' : 'Value')],
      };
    case 'waterfall':
      return {
        title: (row: { category: string }) => row.category,
        items: [
          field('__value__', chinese ? '数值' : 'Value'),
          field('__start__', chinese ? '起始' : 'Start'),
          field('__end__', chinese ? '结束' : 'End'),
        ],
      };
    case 'histogram':
      return {
        ...(options.zero && { title: () => 'x = 0' }),
        items: [channel('y', chinese ? '频数' : 'Frequency')],
      };
  }
}

function chartTooltip(options: ChartOptions, format: FormatValue) {
  const chinese = resolveChartLocale(options.locale) === 'zh-CN';
  switch (options.type) {
    case 'bullet':
      return bulletTooltip(options, format);
    case 'word-cloud': {
      const share = getPercentFormatter({ type: 'word-cloud', locale: options.locale });
      return {
        title: 'text',
        items: [
          (row: { value: number }) => ({
            name: chinese ? '权重 / 词频' : 'Weight / frequency',
            value: format(row.value),
          }),
          (row: { rank: number }) => ({ name: chinese ? '排名' : 'Rank', value: `#${row.rank}` }),
          (row: { share: number }) => ({
            name: chinese ? '占总权重' : 'Share of total weight',
            value: share(row.share),
          }),
        ],
      };
    }
    case 'funnel': {
      const conversion = getPercentFormatter({ type: 'funnel' });
      const baseline = chinese ? '基准' : 'Baseline';
      type Stage = { category: string; value: number };
      return {
        title: 'category',
        items: [
          (row: Stage) => ({
            name: chinese ? '当前值' : 'Current value',
            value: format(row.value),
          }),
          (row: Stage) => {
            const previous = options.metrics.get(row.category)?.previous;
            return {
              name: chinese ? '阶段转化率' : 'Stage conversion',
              value: previous === undefined ? baseline : conversion(previous, row.value),
            };
          },
          (row: Stage) => ({
            name: chinese ? '较上一步流失' : 'Drop-off from previous',
            value: format(options.metrics.get(row.category)?.dropOff),
          }),
        ],
      };
    }
    case 'scatter': {
      type Point = { x: number; y: number | string; group?: string };
      const { axisXTitle = 'x', axisYTitle = 'y' } = options;
      return options.category
        ? {
            title: (row: Point) => row.y,
            items: [(row: Point) => ({ name: row.group ?? axisXTitle, value: format(row.x) })],
          }
        : {
            title: (row: Point) => row?.group || false,
            items: [
              { channel: 'x', name: axisXTitle, valueFormatter: format },
              { channel: 'y', name: axisYTitle, valueFormatter: format },
            ],
          };
    }
    case 'dual-axes':
      return {
        items: [
          (row: Record<string, unknown>) => ({
            name: options.displayName,
            value: format(row[options.yField]),
          }),
        ],
      };
    case 'pie':
      return {
        items: [
          (row: { category: string; value: number }) => ({
            name: row.category,
            value: format(row.value),
          }),
        ],
      };
    case 'treemap': {
      type Node = { name: string; value: number };
      return {
        items: [
          (row: Node & { data?: Node }) => ({
            name: row.data?.name || row.name,
            value: format(row.data?.value ?? row.value),
          }),
        ],
      };
    }
    case 'violin':
      return {
        title: ({ category, group }: { category: string; group?: string }) =>
          options.grouped && group ? `${category} / ${group}` : category,
        items: options.fields.map((field) => ({ field, valueFormatter: format })),
      };
    case 'radar':
      return {
        title: 'group',
        items: options.fields.map((field) => ({ field, valueFormatter: format })),
      };
  }
}

/** G2 formats fields and channels itself, but callback items must return display values. */
export function getTooltip(options: SeriesOptions): ReturnType<typeof seriesTooltip>;
export function getTooltip(options: BoxplotOptions): ReturnType<typeof boxplotTooltip>;
export function getTooltip(options: MeasureOptions): ReturnType<typeof measureTooltip>;
export function getTooltip(options: ChartOptions): ReturnType<typeof chartTooltip>;
export function getTooltip<T, H extends Title<T> = Title<T>>(
  options: ItemOptions<T> & { title?: H },
): {
  title?: H;
  items: ((FieldItem & { valueFormatter: FormatValue }) | RowItem<T, string>)[];
};
export function getTooltip<T>(
  options: SeriesOptions | BoxplotOptions | MeasureOptions | ChartOptions | ItemOptions<T>,
) {
  const format = getTooltipFormatter(options.tooltip, options.locale);
  const valueFormatter = (value: unknown) =>
    value == null || (typeof value === 'number' && !Number.isFinite(value))
      ? '\u2014'
      : format(value);

  if ('type' in options) {
    switch (options.type) {
      case 'boxplot':
        return boxplotTooltip(valueFormatter);
      case 'heatmap':
      case 'waterfall':
      case 'histogram':
        return measureTooltip(options, valueFormatter);
      case 'bar':
      case 'column':
      case 'line':
      case 'area':
        return seriesTooltip(options, valueFormatter);
      default:
        return chartTooltip(options, valueFormatter);
    }
  }

  const items = options.items.map((item) => {
    if (typeof item !== 'function') return { ...item, valueFormatter };
    return (row: T) => {
      const entry = item(row);
      return { ...entry, value: valueFormatter(entry.value) };
    };
  });
  return options.title === undefined ? { items } : { title: options.title, items };
}

export function getCompactTooltipStyle(layout: 'single' | 'grouped' | 'inline') {
  return {
    position: 'top' as const,
    offset: [0, 6] as [number, number],
    css: {
      '.g2-tooltip': {
        padding: '2px 7px',
        width: 'max-content',
        'max-width': '100%',
        'max-height': 'calc(100vh - 8px)',
        'box-sizing': 'border-box',
        'overflow-y': 'auto',
        'font-size': '12px',
        transition: 'none',
      },
      '.g2-tooltip-list-item-value': {
        'white-space': layout === 'inline' ? 'normal' : 'nowrap',
        'font-weight': '500',
      },
      ...(layout !== 'grouped' && {
        '.g2-tooltip-title': { display: 'none' },
        '.g2-tooltip-list-item-marker': { display: 'none' },
      }),
      ...(layout === 'inline' && {
        '.g2-tooltip-list': { display: 'flex', 'flex-wrap': 'wrap', gap: '2px 12px' },
        '.g2-tooltip-list-item': { 'column-gap': '4px', 'max-width': '100%' },
      }),
    },
  };
}

/** Anchor the native tooltip to a hovered band or the active series marker. */
export function createCompactTooltipPlacement(chart: Chart) {
  let floating: HTMLElement | undefined;
  const dismiss = (event: Event) => {
    if (event.type === 'scroll' && event.target === floating) return;
    chart.emit('tooltip:hide', {});
  };
  const restore = () => {
    if (!floating) return;
    floating.ownerDocument.removeEventListener('scroll', dismiss, true);
    floating.removeEventListener('pointerleave', dismiss);
    floating.style.position = 'absolute';
    floating.style.maxWidth = '100%';
    chart.getContainer().appendChild(floating);
    floating = undefined;
  };
  const position = (band?: { getBounds(): { center: ArrayLike<number> } }) => {
    const container = chart.getContainer();
    const tip = floating ?? container.querySelector<HTMLElement>('.g2-tooltip');
    const { canvas, views } = chart.getContext();
    const anchor = band ?? canvas?.getRoot().querySelector('.g2-tooltip-marker');
    const layout = views?.[0]?.layout;
    if (!tip || !anchor || !layout?.innerWidth || !layout.innerHeight) return;
    const { center } = anchor.getBounds();
    const x = center[0];
    const y = center[1];
    const {
      paddingLeft: left = 0,
      paddingTop: top = 0,
      innerWidth: width,
      innerHeight: height,
    } = layout;
    const { offsetWidth: w, offsetHeight: h } = tip;
    const preferBottom = y < top + height / 2;
    const tipY = Math.max(
      0,
      Math.min(preferBottom ? top + height - h : top, container.clientHeight - h),
    );
    const overlaps = y + 5 > tipY && y - 5 < tipY + h;
    // A full-width band, unlike a point, cannot be cleared by shifting horizontally.
    if (h > container.clientHeight || (band && overlaps)) {
      const doc = container.ownerDocument;
      const viewport = doc.documentElement;
      const rect = container.getBoundingClientRect();
      if (!floating) {
        floating = tip;
        doc.body.appendChild(tip);
        doc.addEventListener('scroll', dismiss, true);
      }
      tip.style.position = 'fixed';
      tip.style.maxWidth = `${Math.min(container.clientWidth, viewport.clientWidth - 8)}px`;
      const scrollable = tip.scrollHeight > tip.clientHeight;
      tip.style.pointerEvents = scrollable ? 'auto' : 'none';
      if (scrollable) tip.addEventListener('pointerleave', dismiss);
      const below = viewport.clientHeight - rect.bottom;
      const fitsBelow = below >= h + 4;
      const fitsAbove = rect.top >= h + 4;
      const bottom = fitsBelow === fitsAbove ? preferBottom : fitsBelow;
      const edge = bottom ? rect.bottom : rect.top - h;
      tip.style.top = `${Math.max(4, Math.min(edge, viewport.clientHeight - h - 4))}px`;
      tip.style.left = `${Math.max(4, Math.min(rect.left + x - w / 2, viewport.clientWidth - w - 4))}px`;
      return;
    }
    restore();
    if (tip.style.pointerEvents === 'auto') tip.style.pointerEvents = 'none';
    // In short cells, try to clear the marker horizontally instead.
    const preferredX = overlaps ? (x < left + width / 2 ? x + 6 : x - w - 6) : x - w / 2;
    const right = Math.min(container.clientWidth, left + width);
    tip.style.top = `${tipY}px`;
    tip.style.left = `${Math.max(0, Math.min(Math.max(left, preferredX), right - w))}px`;
  };
  const hide = () => {
    if (floating && floating.style.pointerEvents !== 'auto') restore();
  };
  return { position, hide, restore };
}
