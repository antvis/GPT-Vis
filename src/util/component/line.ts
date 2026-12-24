import type { SeriesLineStyle } from '../../types';
import { CHART_STYLE_DEFAULTS } from '../tokens';

type GroupRow = { group?: string };

/** Override inherited dashes, but preserve an explicit local mark setting. */
export function getLineDashStyle(
  { dashed, mark }: SeriesLineStyle,
  { lineWidth, lineCap }: { lineWidth?: unknown; lineCap?: unknown },
  rows?: GroupRow[],
): { lineDash?: number[] | ((data: GroupRow | GroupRow[]) => number[]) } {
  if (dashed === undefined || mark?.line?.lineDash !== undefined) return {};
  const [length, gap] = CHART_STYLE_DEFAULTS.lineDash;
  // Round and square caps extend into the gap by half a stroke on each side.
  const width = typeof lineWidth === 'number' ? lineWidth : CHART_STYLE_DEFAULTS.lineWidth;
  const extra = lineCap === 'butt' ? 0 : Math.max(0, width - CHART_STYLE_DEFAULTS.lineWidth);
  const pattern = [length, gap + extra];
  if (typeof dashed === 'boolean') return { lineDash: dashed ? pattern : [] };
  if (!rows || !Array.isArray(dashed)) return {};

  const groups = new Set(dashed);
  // Radar uses an empty string as the internal key for ungrouped polygons.
  if (groups.has('') && !rows.some((row) => row.group === '')) groups.delete('');
  return {
    lineDash: (data) => {
      // G2 passes a series for cartesian lines and one polygon record for radar.
      const row = Array.isArray(data) ? data[0] : data;
      return row?.group !== undefined && groups.has(row.group) ? pattern : [];
    },
  };
}
