import {
  check,
  checkRows,
  numeric,
  panelBase,
  text,
  valueScale,
  type PanelChart,
  type PanelOptions,
  type PreparedPanels,
} from '../../gpt-vis/panel-config';
import { createPanelGrid } from '../../gpt-vis/panel-grid';
import type { PanelScales } from '../../util/component/panel';
import { resolveChartLocale } from '../../util/locale';
import { getPointSizeExtent } from '../scatter';

const facetTypes = ['bar', 'column', 'line', 'area', 'scatter'];

type WithFields<T> = T | (T & Record<string, unknown>);
type FacetTemplate<T extends PanelChart> = T extends PanelChart
  ? {
      chart: Omit<T, 'data' | 'title'>;
      data: WithFields<T['data'][number]>[];
      includeOverall?: T['type'] extends 'scatter' ? boolean : never;
    }
  : never;

export type FacetConfig = PanelOptions & {
  type: 'facet';
  /** Literal field on each input row, independent of series color. */
  by: string;
} & FacetTemplate<Exclude<PanelChart, { type: 'pie' }>>;

export const Facet = createPanelGrid;

export function prepareFacet(config: FacetConfig, locale?: string): PreparedPanels {
  const base = panelBase(config, ['chart', 'by', 'data', 'includeOverall']);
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

function extent(values: Iterable<number>) {
  let min = Infinity;
  let max = -Infinity;
  for (const value of values) {
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return numeric(min, max);
}

function facetScales(
  full: Exclude<PanelChart, { type: 'pie' }>,
  charts: PanelChart[],
): PanelScales {
  const groups = new Map<string, number>();
  for (const { group } of full.data) {
    if (group !== undefined && !groups.has(group)) groups.set(group, groups.size);
  }
  if (full.type === 'scatter') {
    return {
      groups,
      x: extent(full.data.map((row) => row.x)),
      y: extent(full.data.map((row) => row.y)),
      sizeExtent: getPointSizeExtent(full.data),
    };
  }
  const keys =
    full.type === 'line' || full.type === 'area'
      ? full.data.map((row) => row.time)
      : full.data.map((row) => row.category);
  const x = keys.every((key): key is number => typeof key === 'number')
    ? extent(keys)
    : { domain: [...new Set(keys.map(String))] };
  return { groups, x, y: valueScale(charts) };
}
