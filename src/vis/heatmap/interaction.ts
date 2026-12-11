import type { Continuous } from '@antv/component';
import type { Chart, G2Context } from '@antv/g2';
import { formatCompactNumber } from '../../util/number-format';

type Scene = NonNullable<G2Context['canvas']>['document'];
type Cell = ReturnType<Scene['getElementsByClassName']>[number];
type Legend = Pick<
  Continuous,
  'showIndicator' | 'querySelector' | 'selection' | 'addEventListener' | 'removeEventListener'
>;
type HoverPaint = {
  zIndex: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetY: number;
};

/** Snap to nearby observed values rather than implying that the cursor value exists in the data. */
export function sampleValue(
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

export function bindLegendProbe(
  chart: Chart,
  ownerDocument: Document,
  span: number,
  paint: HoverPaint,
) {
  const scene = () => chart.getContext().canvas?.document;
  let legend: Legend | undefined;
  let cellsByValue: Map<number, Cell[]> | undefined;
  let activeValue: number | undefined;
  let dragging = false;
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
    dragging = false;
    ownerDocument?.removeEventListener('pointerup', endDrag);
    ownerDocument?.removeEventListener('pointercancel', endDrag);
  };
  const startDrag = () => {
    dragging = true;
    clearProbe();
    ownerDocument?.addEventListener('pointerup', endDrag);
    ownerDocument?.addEventListener('pointercancel', endDrag);
  };

  const onSample = (event: { detail?: { value?: number } }) => {
    const value = event.detail?.value;
    if (!legend || dragging || typeof value !== 'number' || !Number.isFinite(value)) {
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
    legend.showIndicator(match, formatCompactNumber(match));
  };

  const detach = () => {
    legend?.removeEventListener('indicate', onSample);
    legend?.removeEventListener('pointerout', clearProbe);
    legend?.removeEventListener('pointerdown', startDrag, true);
    legend?.removeEventListener('valuechange', onSelectionChange);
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
    paintHandles();
  };
  const showCellValue = (event: {
    nativeEvent?: boolean;
    data?: { data?: { value?: number } };
  }) => {
    const value = event.data?.data?.value;
    if (event.nativeEvent && typeof value === 'number')
      legend?.showIndicator(value, formatCompactNumber(value));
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
