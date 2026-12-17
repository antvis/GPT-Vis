import { resolveChartLocale } from '../../util/locale';
import { facetScales, valueScale } from './scales';
import type { CompositionConfig, PanelChart } from './types';

const facetTypes = ['bar', 'column', 'line', 'area', 'scatter'];
const chartTypes = [...facetTypes, 'pie'];

function check(condition: unknown, path: string, message: string): asserts condition {
  if (!condition) throw new Error(`${path}: ${message}`);
}

function text(value: unknown): value is string {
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

function checkRows(chart: PanelChart, path: string) {
  const { type, data } = chart;
  check(Array.isArray(data) && data.length, path + 'data', 'expected a nonempty array');
  checkTitles(chart, path);
  const series = type !== 'pie' && chart.data[0]?.group !== undefined;
  if ('annotations' in chart)
    check(Array.isArray(chart.annotations), path + 'annotations', 'expected an array');
  for (const key of ['group', 'stack'] as const) {
    if (!Object.hasOwn(chart, key)) continue;
    const flag = Reflect.get(chart, key);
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

/** Validate and compute all domains before touching the previous chart or its wrapper. */
export function prepareComposition(config: CompositionConfig, locale?: string) {
  const { type, title, subtitle, theme, style } = config;
  const base = { type, title, subtitle, theme, style };
  checkTitles(config, '');
  const allowed =
    type === 'concat' ? ['charts', 'shareScales'] : ['chart', 'by', 'data', 'includeOverall'];
  for (const key of Object.keys(config))
    check(Object.hasOwn(base, key) || allowed.includes(key), key, `unsupported ${type} option`);
  if (config.type === 'concat') {
    const { charts, shareScales } = config;
    check(Array.isArray(charts) && charts.length, 'charts', 'expected a nonempty array');
    if (shareScales !== undefined)
      check(
        Array.isArray(shareScales) && shareScales.length === 1 && shareScales[0] === 'value',
        'shareScales',
        'expected ["value"]',
      );
    for (const [i, chart] of charts.entries()) {
      const path = `charts[${i}].`;
      check(chartTypes.includes(chart?.type), path + 'type', `expected ${chartTypes.join(', ')}`);
      if (shareScales)
        check(
          chart.type !== 'scatter' && chart.type !== 'pie',
          path + 'type',
          'no value axis for shareScales',
        );
      checkRows(chart, path);
    }
    return { ...base, charts, scales: shareScales ? { y: valueScale(charts) } : undefined };
  }
  const { chart, data, by, includeOverall } = config;
  check(facetTypes.includes(chart?.type), 'chart.type', `expected ${facetTypes.join(', ')}`);
  for (const key of ['data', 'title'])
    check(!Object.hasOwn(chart, key), `chart.${key}`, 'not allowed in a facet template');
  check(text(by), 'by', 'expected a field name');
  if (includeOverall !== undefined)
    check(
      chart.type === 'scatter' && typeof includeOverall === 'boolean',
      'includeOverall',
      'expected a boolean on scatter only',
    );
  // The template and rows come from the same discriminated union branch.
  const full = { ...chart, data } as Exclude<PanelChart, { type: 'pie' }>;
  checkRows(full, '');
  const partitions = new Map<string, (typeof data)[number][]>();
  for (const [i, row] of data.entries()) {
    const name: unknown = Object.hasOwn(row, by) && Reflect.get(row, by);
    check(text(name), `data[${i}].${by}`, 'expected a nonblank facet label');
    const rows = partitions.get(name) ?? [];
    rows.push(row);
    partitions.set(name, rows);
  }
  const charts = Array.from(
    partitions,
    ([title, data]) => ({ ...chart, title, data }) as PanelChart,
  );
  const scales = facetScales(full, charts);
  if (includeOverall)
    charts.unshift({ ...full, title: resolveChartLocale(locale) === 'zh-CN' ? '总体' : 'Overall' });
  return { ...base, charts, scales };
}
