import { format } from '@antv/vendor/d3-format';

const formatDecimal = format('.4~r');
const formatSI = format('.4~s');

export function formatCompactNumber(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return String(value);
  return Math.abs(value) < 1 ? formatDecimal(value) : formatSI(value);
}
