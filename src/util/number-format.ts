import { format, formatSpecifier } from '@antv/vendor/d3-format';
import type { TooltipConfig } from '../types';
import { resolveChartLocale } from './locale';
import { roundNumber } from './number-precision';

const formatters = new Map<string, Intl.NumberFormat>();

function compact(value: number, locale?: string, precision = 0): string {
  const language = resolveChartLocale(locale);
  const small = Math.abs(value) < 1;
  const key = `${language}:${small}:${precision}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(
      language,
      small
        ? { maximumSignificantDigits: 4 + precision }
        : { notation: 'compact', useGrouping: true, maximumFractionDigits: 2 + precision },
    );
    formatters.set(key, formatter);
  }
  // Keep the mathematical minus used by D3 labels, and never display negative zero.
  return formatter.format(value || 0).replace(/^-/, '\u2212');
}

export function formatCompactNumber(value: unknown, locale?: string): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return String(value);
  return compact(value, locale);
}

const tinyCoordinate = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 4 });

/** Computed coordinates are not measures: keep years ungrouped and never abbreviate them. */
export function formatCoordinate(value: number): string {
  if (value !== 0 && Math.abs(value) < 1e-4) return tinyCoordinate.format(value);
  return String(roundNumber(value, 4));
}

type NumberFormatter = (value: unknown) => string;

export function resolveNumberFormatter(specifier?: string): NumberFormatter | undefined {
  if (typeof specifier !== 'string' || !specifier) return undefined;
  try {
    const parsed = formatSpecifier(specifier);
    if ((parsed.width ?? 0) > 100) return undefined;
    const formatNumber = format(specifier);
    return (value) =>
      typeof value === 'number' && Number.isFinite(value) ? formatNumber(value) : String(value);
  } catch {
    return undefined;
  }
}

export function getAxisFormatter(specifier?: string, locale?: string) {
  const custom = resolveNumberFormatter(specifier);
  if (custom) return custom;
  let previousTicks: unknown[] | undefined;
  let precision = 0;
  return (value: unknown, _index?: number, ticks?: unknown[]) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) return String(value);
    // G2 passes the tick array to both measurement and rendering. Use one precision per axis.
    // Crosshair tags reuse the axis precision between tick renders.
    if (ticks && ticks !== previousTicks) {
      previousTicks = ticks;
      precision = 0;
      const numbers = ticks.filter(
        (tick): tick is number => typeof tick === 'number' && Number.isFinite(tick),
      );
      while (
        precision < 15 &&
        numbers.some(
          (tick, i) =>
            i > 0 &&
            tick !== numbers[i - 1] &&
            compact(tick, locale, precision) === compact(numbers[i - 1], locale, precision),
        )
      ) {
        precision++;
      }
    }
    return compact(value, locale, precision);
  };
}

export function getTooltipFormatter(tooltip?: TooltipConfig, locale?: string): NumberFormatter {
  const custom = resolveNumberFormatter(tooltip?.format);
  if (custom) return custom;
  const full = new Intl.NumberFormat(resolveChartLocale(locale), { maximumSignificantDigits: 17 });
  return (value) =>
    typeof value === 'number' && Number.isFinite(value) ? full.format(value || 0) : String(value);
}
