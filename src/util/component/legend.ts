import type { Chart, Theme } from '@antv/g2';
import { resolveChartLocale } from '../locale';
import { formatCompactNumber } from '../number-format';
import { bindLegendProbe } from './legend-probe';
import type { getCellHighlight } from './state';

type ColorLegendOptions =
  | { type: 'distribution' | 'radar' | 'bullet-measure' }
  | { type: 'bullet-target'; shape: 'line' | 'hyphen' }
  | { type: 'scatter'; sized: boolean }
  | { type: 'histogram'; locale?: string }
  | {
      type: 'dual-axes';
      series: ReadonlyMap<string, { type: 'line' | 'column'; displayName: string }>;
    };

export function getColorLegend(visible: boolean, options?: ColorLegendOptions) {
  // Composite marks disable only their own color guide, not sibling legends.
  if (options?.type === 'distribution')
    return { color: visible ? { position: 'top' } : false } as const;
  if (options?.type === 'bullet-measure')
    return { color: visible ? { title: false, itemMarker: 'square' } : false } as const;
  if (!visible) return false;
  switch (options?.type) {
    case 'bullet-target':
      return {
        color: { title: false, itemMarker: options.shape, itemMarkerLineWidth: 2 },
      } as const;
    case 'radar':
      return { color: { itemMarker: 'smooth' } };
    case 'scatter':
      return options.sized ? ({ color: {}, size: false } as const) : { color: {} };
    case 'histogram':
      return {
        color: {
          title: resolveChartLocale(options.locale) === 'zh-CN' ? '箱中心' : 'Bin center',
          showTitle: true,
        },
      };
    case 'dual-axes':
      return {
        color: {
          labelFormatter: (value: string) => options.series.get(value)?.displayName || value,
          itemMarker: (value: string) =>
            options.series.get(value)?.type === 'line' ? 'smooth' : 'rect',
        },
      };
    default:
      return { color: {} };
  }
}

/** The ribbon ticks and the interactive indicator share one number format. */
export function getContinuousLegend(theme: Theme, span: number, locale?: string) {
  const ink = theme.axisX?.labelFill;
  const formatValue = (value: number) => formatCompactNumber(value, locale);
  return {
    formatValue,
    bindProbe: (
      chart: Chart,
      ownerDocument: Document,
      paint: ReturnType<typeof getCellHighlight>['state']['active'],
    ) => bindLegendProbe(chart, ownerDocument, span, paint, formatValue),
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
