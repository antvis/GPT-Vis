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
  function slots<K extends 'measures' | 'targets' | 'ranges'>(
    key: K,
    itemOf: RowItem<BulletRow[K][number], string>,
  ) {
    const count = options.rows.reduce((max, row) => Math.max(max, row[key].length), 0);
    return Array.from({ length: count }, (_, i) => (row: BulletRow) => {
      const item = row[key][i];
      return item ? itemOf(item) : { name: '', value: '' };
    });
  }
  return {
    title: (row: BulletRow) => row.category,
    items: [
      ...slots('measures', ({ name, value }) => ({
        name,
        value: format(value),
        color: options.measureColor(name),
      })),
      ...slots('targets', ({ name, value, order }) => ({
        name,
        value: format(value),
        color: options.targetColor(order),
      })),
      ...slots('ranges', ({ name, from, to }) => ({
        name,
        value: `${format(from)} - ${format(to)}`,
        color: options.ink,
      })),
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
