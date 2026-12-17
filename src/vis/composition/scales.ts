import { getIntervalExtent, type SharedNumericScale } from '../../util/component/axis';
import type { PanelScales } from '../../util/component/panel';
import { getPointSizeExtent } from '../scatter';
import type { PanelChart } from './types';

function numeric(min: number, max: number, pad = 0): SharedNumericScale {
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

function extent(values: Iterable<number>) {
  let min = Infinity;
  let max = -Infinity;
  for (const value of values) {
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return numeric(min, max);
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

export function facetScales(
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
