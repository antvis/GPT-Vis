import type { Continuous } from '@antv/component';
import type { Chart, G2Context, Theme } from '@antv/g2';

import { formatCompactNumber } from '../number-format';
import type { getCellHighlight } from './state';

/** The ribbon ticks and the interactive indicator share one number format. */
export function getContinuousLegend(theme: Theme, span: number, locale?: string) {
  const ink = theme.axisX?.labelFill;
  const formatValue = (value: number) => formatCompactNumber(value, locale);
  return {
    formatValue,
    bind: (chart: Chart, paint: ReturnType<typeof getCellHighlight>['state']['active']) =>
      bindLegendProbe(chart, span, paint, formatValue),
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

type Scene = NonNullable<G2Context['canvas']>['document'];
type Cell = ReturnType<Scene['getElementsByClassName']>[number];
type Legend = Pick<
  Continuous,
  | 'showIndicator'
  | 'querySelector'
  | 'selection'
  | 'addEventListener'
  | 'removeEventListener'
  | 'getBounds'
  | 'getLocalPosition'
  | 'setLocalPosition'
>;

/** Snap to nearby observed values rather than implying that the cursor value exists in the data. */
function sampleValue(
  values: Iterable<number>,
  value: number,
  [min, max]: readonly [number, number],
  radius: number,
) {
  if (value < min || value > max) return;
  let nearest: number | undefined;
  let distance = radius;
  for (const candidate of values) {
    if (candidate < min || candidate > max) continue;
    const delta = Math.abs(candidate - value);
    if (
      delta < distance ||
      (delta === distance && (nearest === undefined || candidate < nearest))
    ) {
      nearest = candidate;
      distance = delta;
    }
  }
  return nearest;
}

function bindLegendProbe(
  chart: Chart,
  span: number,
  paint: Record<string, unknown>,
  formatValue: (value: number) => string,
) {
  const scene = () => chart.getContext().canvas?.document;
  let legend: Legend | undefined;
  let cellsByValue: Map<number, Cell[]> | undefined;
  let activeValue: number | undefined;
  let dragDocument: Document | undefined;
  const original = new Map<Cell, Record<string, unknown>>();

  const apply = (cell: Cell, style: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(style)) cell.setAttribute(key, value);
  };

  const restore = () => {
    for (const [cell, style] of original) apply(cell, style);
    original.clear();
    activeValue = undefined;
  };
  const hideIndicator = () => {
    const indicator = legend?.querySelector('.legend-indicator');
    if (indicator) indicator.style.visibility = 'hidden';
  };
  const clearProbe = () => {
    restore();
    hideIndicator();
  };
  const invalidate = () => {
    clearProbe();
    cellsByValue = undefined;
  };
  const paintHandles = () => {
    if (!legend) return;
    const scale = chart.getScaleByChannel('color');
    if (!scale) return;
    for (const [index, end] of ['start', 'end'].entries()) {
      const fill = scale.map(legend.selection[index]);
      const marker = legend.querySelector(`.legend-${end}-handle`)?.querySelector('path');
      if (typeof fill === 'string') marker?.setAttribute('fill', fill);
    }
  };
  const onSelectionChange = () => {
    invalidate();
    paintHandles();
  };
  const endDrag = () => {
    dragDocument?.removeEventListener('pointerup', endDrag);
    dragDocument?.removeEventListener('pointercancel', endDrag);
    dragDocument = undefined;
  };
  const startDrag = () => {
    dragDocument = chart.getContainer().ownerDocument;
    clearProbe();
    dragDocument.addEventListener('pointerup', endDrag);
    dragDocument.addEventListener('pointercancel', endDrag);
  };

  const onSample = (event: { detail?: { value?: number } }) => {
    const value = event.detail?.value;
    if (!legend || dragDocument || typeof value !== 'number' || !Number.isFinite(value)) {
      clearProbe();
      return;
    }
    if (!cellsByValue) {
      cellsByValue = new Map();
      for (const cell of scene()?.getElementsByClassName('element') ?? []) {
        const value = cell.getAttribute('heatmapValue');
        if (typeof value !== 'number' || !Number.isFinite(value)) continue;
        const group = cellsByValue.get(value) ?? [];
        group.push(cell);
        cellsByValue.set(value, group);
      }
    }
    const match = sampleValue(cellsByValue.keys(), value, legend.selection, span * 0.035);
    if (match === undefined) {
      clearProbe();
      return;
    }
    if (activeValue !== match) {
      restore();
      for (const cell of cellsByValue.get(match) ?? []) {
        original.set(
          cell,
          Object.fromEntries(Object.keys(paint).map((key) => [key, cell.getAttribute(key)])),
        );
        apply(cell, paint);
      }
      activeValue = match;
    }
    // Override the continuous component's interpolated readout with the observed value.
    legend.showIndicator(match, formatValue(match));
  };

  const detach = () => {
    legend?.removeEventListener('indicate', onSample);
    legend?.removeEventListener('pointerout', clearProbe);
    legend?.removeEventListener('pointerdown', startDrag, true);
    legend?.removeEventListener('valuechange', onSelectionChange);
  };
  const alignRibbon = () => {
    const ribbon = legend?.querySelector('.legend-ribbon-group');
    const layout = chart.getContext().views?.[0]?.layout;
    if (!legend || !ribbon || !layout) return;
    const { x: left = 0, width, marginRight = 0, paddingRight = 0, insetRight = 0 } = layout;
    if (width === undefined) return;
    const right = left + width;
    const plotRight = right - marginRight - paddingRight - insetRight;
    // Align the ribbon without moving its labels outside the canvas or shrinking the plot.
    const { min, max } = legend.getBounds();
    const minOffset = left - min[0];
    const maxOffset = right - max[0];
    if (minOffset > maxOffset) return;
    const offset = Math.min(Math.max(plotRight - ribbon.getBounds().max[0], minOffset), maxOffset);
    if (!Number.isFinite(offset) || Math.abs(offset) < 0.01) return;
    const [x, y, z] = legend.getLocalPosition();
    legend.setLocalPosition(x + offset, y, z);
  };
  const sync = () => {
    invalidate();
    const current = scene()?.querySelector('.legend-continuous') as Legend | null | undefined;
    if (legend !== current) {
      detach();
      legend = current ?? undefined;
      legend?.addEventListener('indicate', onSample);
      legend?.addEventListener('pointerout', clearProbe);
      legend?.addEventListener('pointerdown', startDrag, true);
      legend?.addEventListener('valuechange', onSelectionChange);
    }
    alignRibbon();
    paintHandles();
  };
  const showCellValue = (event: {
    nativeEvent?: boolean;
    data?: { data?: { value?: number } };
  }) => {
    const value = event.data?.data?.value;
    if (event.nativeEvent && typeof value === 'number')
      legend?.showIndicator(value, formatValue(value));
  };

  chart.on('afterrender', sync);
  chart.on('tooltip:show', showCellValue);
  chart.on('tooltip:hide', hideIndicator);
  chart.on('plot:pointerleave', hideIndicator);
  return () => {
    endDrag();
    invalidate();
    detach();
    chart.off('afterrender', sync);
    chart.off('tooltip:show', showCellValue);
    chart.off('tooltip:hide', hideIndicator);
    chart.off('plot:pointerleave', hideIndicator);
  };
}
