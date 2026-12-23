import type { Theme } from '@antv/g2';
import { formatCompactNumber } from '../number-format';

export function getColorLegend(visible: boolean): false | { color: Record<string, never> };
export function getColorLegend(
  visible: boolean,
  preset: 'distribution',
): { color: false | { position: 'top' } };
export function getColorLegend(visible: boolean, preset?: 'distribution') {
  if (preset === 'distribution') return { color: visible ? { position: 'top' } : false } as const;
  return visible ? { color: {} } : false;
}

/** The ribbon ticks and the interactive indicator share one number format. */
export function getContinuousLegend(theme: Theme, span: number, locale?: string) {
  const ink = theme.axisX?.labelFill;
  const formatValue = (value: number) => formatCompactNumber(value, locale);
  return {
    formatValue,
    legend: {
      color: {
        position: 'top',
        orientation: 'horizontal',
        layout: { justifyContent: 'flex-end' },
        title: false,
        labelFill: ink,
        labelFillOpacity: 1,
        labelFormatter: ({ label }: { label: number }) => formatValue(Number(label)),
        showHandle: true,
        handleShape: 'basic',
        handleMarkerSymbol: legendHandleSymbol,
        handleMarkerSize: 16,
        handleMarkerFill: ink,
        handleMarkerStroke: ink,
        handleMarkerStrokeOpacity: 1,
        handleMarkerLineWidth: 1,
        handleMarkerPointerEvents: 'stroke',
        handleMarkerIncreasedLineWidthForHitTesting: 16,
        handleMarkerCursor: 'ew-resize',
        showIndicator: true,
        slidable: true,
        step: Math.max(Number.MIN_VALUE, span / 256),
      },
    },
  };
}

function legendHandleSymbol(x: number, y: number, r: number) {
  const radius = 2.5;
  const top = y - r + radius;
  const bottom = y + r - radius;
  return [
    ['M', x - radius, top],
    ['A', radius, radius, 0, 0, 1, x + radius, top],
    ['L', x + radius, bottom],
    ['A', radius, radius, 0, 0, 1, x - radius, bottom],
    ['Z'],
  ];
}
