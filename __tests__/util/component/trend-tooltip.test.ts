import type { Chart } from '@antv/g2';
import { expect, it, vi } from 'vitest';
import {
  bindCompactTooltip,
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

it('pins the native tooltip to the opposite plot edge and keeps both axes clear', () => {
  const tip = { style: {}, offsetWidth: 60, offsetHeight: 24 };
  const center = [40, 43];
  const marker = { getBounds: () => ({ center }) };
  const on = vi.fn();
  const chart = {
    on,
    off: vi.fn(),
    getContainer: () => ({ clientWidth: 250, clientHeight: 90, querySelector: () => tip }),
    getContext: () => ({
      canvas: { getRoot: () => ({ querySelector: () => marker }) },
      views: [{ layout: { paddingLeft: 40, paddingTop: 4, innerWidth: 200, innerHeight: 80 } }],
    }),
  } as unknown as Chart;
  const cleanup = bindCompactTooltip(chart);
  const show = on.mock.calls.find(([name]) => name === 'tooltip:show')![1];
  const event = { nativeEvent: true, data: { data: { x: 1 } } };
  show(event);
  expect(tip.style).toEqual({ top: '60px', left: '40px' });
  center.splice(0, 2, 240, 45);
  show(event);
  expect(tip.style).toEqual({ top: '4px', left: '180px' });
  tip.offsetHeight = 88;
  show(event);
  expect(tip.style).toEqual({ top: '2px', left: '174px' });
  cleanup();
  expect(chart.off).toHaveBeenCalledWith('tooltip:show', show);
});

it('moves an oversized native tooltip outside a clipped cell and releases it on cleanup', () => {
  const tip = {
    style: { position: 'absolute' },
    offsetWidth: 80,
    offsetHeight: 88,
    clientHeight: 86,
    scrollHeight: 86,
    removeEventListener: vi.fn(),
  };
  const doc = {
    body: { appendChild: vi.fn() },
    documentElement: { clientWidth: 360, clientHeight: 640 },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  Object.assign(tip, { ownerDocument: doc });
  const host = {
    ownerDocument: doc,
    clientWidth: 220,
    clientHeight: 46,
    querySelector: () => tip,
    appendChild: vi.fn(),
    getBoundingClientRect: () => ({ top: 8, bottom: 54, left: 10 }),
  };
  const on = vi.fn();
  const chart = {
    on,
    off: vi.fn(),
    getContainer: () => host,
    getContext: () => ({
      canvas: {
        getRoot: () => ({ querySelector: () => ({ getBounds: () => ({ center: [80, 40] }) }) }),
      },
      views: [{ layout: { innerWidth: 220, innerHeight: 46 } }],
    }),
  } as unknown as Chart;
  const cleanup = bindCompactTooltip(chart);
  const show = on.mock.calls.find(([name]) => name === 'tooltip:show')![1];
  show({ nativeEvent: true, data: { data: { x: 1 } } });
  expect(doc.body.appendChild).toHaveBeenCalledWith(tip);
  expect(tip.style).toMatchObject({ position: 'fixed', top: '54px' });
  cleanup();
  expect(host.appendChild).toHaveBeenCalledWith(tip);
  expect(doc.removeEventListener).toHaveBeenCalledWith('scroll', expect.any(Function), true);
});
