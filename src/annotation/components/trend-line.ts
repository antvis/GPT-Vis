import type { AnnotationComponent } from '../registry';
import { axisPosition, finiteValue } from '../utils';
import { path } from './path';

export const trendLine: AnnotationComponent<'trendLine'> = {
  g2: (
    annotations,
    { mapping: { x, y, data }, deriveVisibleData, requestPointDimming, preserveScaleDomain },
  ) => {
    for (const { method = 'linear' } of annotations) {
      if (method !== 'linear')
        throw new Error('Invalid annotation: trendLine method must be linear.');
    }
    const segment =
      deriveVisibleData?.((rows) => fitLinear(rows, x, y)) ?? (() => fitLinear(data, x, y));
    const endpoints = segment();
    if (!endpoints.length) return [];
    requestPointDimming?.(() => segment().length > 0);
    preserveScaleDomain?.(['x', 'y']);
    return annotations.flatMap(({ label, style }) =>
      path.create({ data: endpoints, label, style }, { segment }),
    );
  },
};

function fitLinear<T extends object>(data: readonly T[], x: keyof T & string, y: keyof T & string) {
  if (data.length < 2) return [];

  // Center and scale before forming products, including for tightly spaced timestamps.
  const xs = extent(data, x);
  if (xs.min === xs.max) return [];
  const ys = extent(data, y);
  let meanX = 0;
  let meanY = 0;
  let xx = 0;
  let xy = 0;
  for (const [i, row] of data.entries()) {
    const u = (Number(row[x]) - xs.origin) / xs.scale;
    const v = (Number(row[y]) - ys.origin) / ys.scale;
    const dx = u - meanX;
    meanX += dx / (i + 1);
    meanY += (v - meanY) / (i + 1);
    xx += dx * (u - meanX);
    xy += dx * (v - meanY);
  }
  const slope = xy / xx;
  const endpoints = [];
  for (const value of [xs.min, xs.max]) {
    const u = (value - xs.origin) / xs.scale;
    const fit = ys.origin + ys.scale * (meanY + slope * (u - meanX));
    if (!Number.isFinite(fit)) return [];
    endpoints.push({ ...axisPosition<T>(x, value), ...axisPosition<T>(y, fit) });
  }
  return endpoints;
}

function extent<T extends object>(rows: readonly T[], field: keyof T & string) {
  let min = Infinity;
  let max = -Infinity;
  for (const row of rows) {
    const value = finiteValue(row[field], field);
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  // Opposite finite extremes can overflow their difference.
  return Number.isFinite(max - min)
    ? { min, max, origin: min, scale: max - min || 1 }
    : { min, max, origin: 0, scale: Math.max(-min, max) };
}
