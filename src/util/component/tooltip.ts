import type { TooltipConfig } from '../../types';
import { getTooltipFormatter } from '../number-format';

type FormatValue = (value: unknown) => string;
type BaseOptions = { tooltip?: TooltipConfig; locale?: string };
type SeriesOptions = BaseOptions & {
  type: 'line' | 'area' | 'bar' | 'column';
  grouped: boolean;
  axisYTitle?: string;
};
type BoxplotOptions = BaseOptions & { type: 'boxplot' };
type FieldItem = { field: string; name?: string } | { channel: string; name: string };
type RowItem<T, V> = (row: T) => { name: string; value: V; color?: string };
type Title<T> = string | ((row: T) => string | number | false);
type ItemOptions<T> = BaseOptions & { title?: Title<T> } & (
    | { items: (FieldItem | RowItem<T, unknown>)[] }
    | { buildItems: (format: FormatValue) => RowItem<T, string>[] }
  );

function seriesTooltip(options: SeriesOptions, formatValue: FormatValue) {
  const key = options.type === 'line' || options.type === 'area' ? 'time' : 'category';
  return {
    items: [
      (row: Record<string, unknown>) => ({
        name: options.grouped ? row.group : options.axisYTitle || row[key],
        value: formatValue(row.value),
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

/** G2 formats fields and channels itself, but callback items must return display values. */
export function getTooltip(options: SeriesOptions): ReturnType<typeof seriesTooltip>;
export function getTooltip(options: BoxplotOptions): ReturnType<typeof boxplotTooltip>;
export function getTooltip<T, H extends Title<T> = Title<T>>(
  options: ItemOptions<T> & { title?: H },
): {
  title?: H;
  items: ((FieldItem & { valueFormatter: FormatValue }) | RowItem<T, string>)[];
};
export function getTooltip<T>(options: SeriesOptions | BoxplotOptions | ItemOptions<T>) {
  const format = getTooltipFormatter(options.tooltip, options.locale);
  const valueFormatter = (value: unknown) =>
    value == null || (typeof value === 'number' && !Number.isFinite(value))
      ? '\u2014'
      : format(value);

  if ('type' in options) {
    return options.type === 'boxplot'
      ? boxplotTooltip(valueFormatter)
      : seriesTooltip(options, valueFormatter);
  }

  if ('buildItems' in options)
    return { title: options.title, items: options.buildItems(valueFormatter) };
  const items = options.items.map((item) => {
    if (typeof item !== 'function') return { ...item, valueFormatter };
    return (row: T) => {
      const entry = item(row);
      return { ...entry, value: valueFormatter(entry.value) };
    };
  });
  return options.title === undefined ? { items } : { title: options.title, items };
}
