import type { Chart } from '@antv/g2';
import { EventEmitter } from 'node:events';
import { expect, it, vi } from 'vitest';
import {
  bindSeriesInteraction,
  bindTouchTooltip,
  getInteraction,
} from '../../src/util/interaction';
import { getMini } from '../../src/util/mini';

it('positions native tooltips without duplicating shared touch handlers and detaches listeners', () => {
  const querySelector = vi.fn();
  const chart = Object.assign(new EventEmitter(), {
    getContainer: () => ({ querySelector }),
    getContext: () => ({ views: [{}] }),
  });
  const cleanup = bindSeriesInteraction(chart as unknown as Chart, getMini(true), 'default');
  expect(chart.listenerCount('plot:pointerup')).toBe(0);
  chart.emit('tooltip:show', { nativeEvent: false });
  expect(querySelector).not.toHaveBeenCalled();
  chart.emit('tooltip:show', { nativeEvent: true });
  expect(querySelector).toHaveBeenCalledWith('.g2-tooltip');
  cleanup();
  expect(chart.eventNames()).toEqual([]);
});

it('configures native touch interactions without a delay', () => {
  vi.stubGlobal('navigator', { maxTouchPoints: 1 });
  try {
    const options = {
      type: 'area',
      grouped: true,
      mini: getMini(true),
      color: 'blue',
    } as const;
    expect(getInteraction(options)).toMatchObject({ tooltip: { wait: 0, series: true } });
    expect(getInteraction({ type: 'bullet' })).toMatchObject({ tooltip: { series: false } });
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each(['pointermove', 'pointercancel', 'beforedestroy'])(
  'cancels a pending tap on %s',
  (reason) => {
    const frames = new Map<number, FrameRequestCallback>();
    const ownerDocument = Object.assign(new EventTarget(), {
      defaultView: {
        navigator: { maxTouchPoints: 1 },
        requestAnimationFrame: (fn: FrameRequestCallback) => frames.set(1, fn).size,
        cancelAnimationFrame: (id: number) => frames.delete(id),
      },
    });
    const element = Object.assign(new EventTarget(), { ownerDocument });
    const chart = new EventEmitter();
    bindTouchTooltip(chart as unknown as Chart, element as unknown as HTMLElement);
    const pointer = (type: string, clientX = 5) =>
      element.dispatchEvent(
        Object.assign(new Event(type), {
          pointerType: 'touch',
          pointerId: 1,
          isPrimary: true,
          clientX,
          clientY: 0,
        }),
      );
    pointer('pointerdown');
    chart.emit('tooltip:show', { nativeEvent: true, data: { data: { x: 0 } } });
    if (reason !== 'beforedestroy') pointer(reason, 50);
    pointer('pointerup');
    if (reason === 'beforedestroy') expect(frames.size).toBe(1);
    else expect(frames.size).toBe(0);
    chart.emit('beforedestroy');
    expect(frames.size).toBe(0);
    expect(chart.listenerCount('tooltip:show')).toBe(0);
    const hide = vi.fn();
    chart.on('tooltip:hide', hide);
    ownerDocument.dispatchEvent(new Event('pointerdown'));
    expect(hide).not.toHaveBeenCalled();
  },
);
