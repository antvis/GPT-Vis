import type { Chart } from '@antv/g2';
import { expect, it, vi } from 'vitest';
import {
  bindCompactTrendTooltip,
  trendTooltipControls,
} from '../../../src/util/component/trend-tooltip';

it('keeps only the latest keyboard selection until first paint and cancels it on close', () => {
  const listeners = new Set<() => void>();
  const emit = vi.fn();
  const chart = {
    emit,
    getContext: () => ({ views: [] }),
    once: (_event: string, fn: () => void) => listeners.add(fn),
    off: (_event: string, fn: () => void) => listeners.delete(fn),
  } as unknown as Chart;
  const controls = trendTooltipControls(() => chart);
  controls.showTooltip(1);
  controls.hideTooltip();
  expect(listeners.size).toBe(0);
  controls.showTooltip(2);
  controls.showTooltip(3);
  expect(listeners.size).toBe(1);
  expect(emit).toHaveBeenCalledTimes(1);
  listeners.forEach((fn) => fn());
  expect(emit).toHaveBeenLastCalledWith('tooltip:show', { data: { data: { x: 3 } } });
});

it('positions native tooltips without duplicating shared touch handlers and detaches listeners', () => {
  const on = vi.fn();
  const off = vi.fn();
  const querySelector = vi.fn();
  const chart = {
    on,
    off,
    getContainer: () => ({ querySelector }),
    getContext: () => ({ views: [{}] }),
  } as unknown as Chart;
  const cleanup = bindCompactTrendTooltip(chart);
  const handlers = Object.fromEntries(on.mock.calls);
  expect(handlers['plot:pointerup']).toBeUndefined();
  handlers['tooltip:show']({ nativeEvent: false });
  expect(querySelector).not.toHaveBeenCalled();
  handlers['tooltip:show']({ nativeEvent: true });
  expect(querySelector).toHaveBeenCalledWith('.g2-tooltip');
  cleanup();
  expect(off.mock.calls).toEqual(on.mock.calls);
});
