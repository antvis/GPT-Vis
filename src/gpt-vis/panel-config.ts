import type { ThemeStyle, VisualizationTheme } from '../types';
import { getIntervalExtent, type SharedNumericScale } from '../util/component/axis';
import type { PanelScales } from '../util/component/panel';
import type { AreaConfig } from '../vis/area';
import type { BarConfig } from '../vis/bar';
import type { ColumnConfig } from '../vis/column';
import type { LineConfig } from '../vis/line';
import type { PieConfig } from '../vis/pie';
import type { ScatterConfig } from '../vis/scatter';

type Chart = AreaConfig | BarConfig | ColumnConfig | LineConfig | PieConfig | ScatterConfig;
type Typed<T extends Chart> = T extends Chart ? T & { type: NonNullable<T['type']> } : never;
export type PanelChart = Typed<Chart>;

export interface PanelOptions {
  title?: string;
  subtitle?: string;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
}

export type PreparedPanels = PanelOptions & {
  type: 'concat' | 'facet';
  charts: PanelChart[];
  scales?: PanelScales;
};

export function panelBase(config: PanelOptions & Pick<PreparedPanels, 'type'>, allowed: string[]) {
  const { type, title, subtitle, theme, style } = config;
  const base = { type, title, subtitle, theme, style };
  checkTitles(config, '');
  for (const key of Object.keys(config))
    check(Object.hasOwn(base, key) || allowed.includes(key), key, `unsupported ${type} option`);
  return base;
}

export function check(condition: unknown, path: string, message: string): asserts condition {
  if (!condition) throw new Error(`${path}: ${message}`);
}

export function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function checkTitles(value: { title?: string; subtitle?: string }, path: string) {
  for (const key of ['title', 'subtitle'] as const) {
    check(
      value[key] === undefined || typeof value[key] === 'string',
      path + key,
      'expected a string',
    );
  }
}

export function checkRows(chart: PanelChart, path: string) {
  const { type, data } = chart;
  check(Array.isArray(data) && data.length, path + 'data', 'expected a nonempty array');
  checkTitles(chart, path);
  const series = type !== 'pie' && chart.data[0]?.group !== undefined;
  if (chart.annotations !== undefined)
    check(Array.isArray(chart.annotations), path + 'annotations', 'expected an array');
  for (const key of ['group', 'stack'] as const) {
    if (!Object.hasOwn(chart, key)) continue;
    const flag = Reflect.get(chart, key);
    if (flag === undefined) continue;
    check(
      type === 'bar' || type === 'column' || (type === 'area' && key === 'stack'),
      path + key,
      `unsupported on ${type}`,
    );
    check(typeof flag === 'boolean', path + key, 'expected a boolean');
    if (flag) check(series, path + 'data[0].group', `required for ${key}`);
  }
  if (type === 'bar' || type === 'column')
    check(!(chart.group && chart.stack), path + 'stack', 'cannot combine group and stack');
  for (const [i, row] of data.entries()) {
    const p = `${path}data[${i}]`;
    check(row && typeof row === 'object' && !Array.isArray(row), p, 'expected a row object');
    if (type !== 'pie') {
      const group = Reflect.get(row, 'group');
      check(
        series ? text(group) : group === undefined,
        p + '.group',
        'supply a nonblank series on every row or omit it on all rows',
      );
    }
    if (type === 'scatter') {
      for (const key of ['x', 'y'])
        check(Number.isFinite(Reflect.get(row, key)), `${p}.${key}`, 'expected a finite number');
      const size = Reflect.get(row, 'size');
      if (size !== undefined)
        check(Number.isFinite(size) && size > 0, p + '.size', 'expected a positive finite number');
      continue;
    }
    const value = Reflect.get(row, 'value');
    check(Number.isFinite(value), p + '.value', 'expected a finite number');
    if (type === 'pie') check(value >= 0, p + '.value', 'expected a nonnegative number');
    if (type === 'line' || type === 'area') {
      const time = Reflect.get(row, 'time');
      check(
        (text(time) || Number.isFinite(time)) && typeof time === typeof chart.data[0].time,
        p + '.time',
        'use either nonblank strings or finite numbers throughout',
      );
    } else check(text(Reflect.get(row, 'category')), p + '.category', 'expected a nonblank string');
  }
  if (type === 'pie')
    check(
      chart.data.some((row) => row.value > 0),
      path + 'data',
      'pie needs a positive total',
    );
}

export function numeric(min: number, max: number, pad = 0): SharedNumericScale {
  const range = max - min;
  if (min === max) {
    const radius = min === 0 ? 1 : Math.abs(min) * 0.05 || Number.MIN_VALUE;
    min = Math.max(-Number.MAX_VALUE, min - radius);
    max = Math.min(Number.MAX_VALUE, max + radius);
  } else if (pad) {
    if (min < 0) min -= range * pad;
    if (max > 0) max += range * pad;
  }
  if (!Number.isFinite(max - min)) throw new Error('Shared numeric axis range is too large.');
  return { domain: [min, max], nice: false, tickCount: 5 };
}

// Stack within each panel first: equal category names in different panels never add up.
export function valueScale(charts: PanelChart[]): SharedNumericScale {
  let min = Infinity;
  let max = -Infinity;
  let pad = 0;
  for (const chart of charts) {
    if (chart.type === 'scatter' || chart.type === 'pie') {
      throw new Error(`shareScales: ${chart.type} has no value axis.`);
    }
    if (chart.type === 'line') {
      for (const { value } of chart.data) {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
      continue;
    }
    const stacked = chart.stack && chart.data[0].group !== undefined;
    const [low, high] =
      chart.type === 'area'
        ? getIntervalExtent({
            type: 'column',
            stacked,
            data: chart.data.map(({ time, value }) => ({ category: String(time), value })),
          })
        : getIntervalExtent({ type: chart.type, data: chart.data, stacked });
    if (chart.type !== 'area' && chart.label !== false)
      pad = Math.max(pad, chart.type === 'bar' ? 0.16 : 0.14);
    min = Math.min(min, low);
    max = Math.max(max, high);
  }
  return numeric(min, max, pad);
}
