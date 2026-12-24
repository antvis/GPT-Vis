import type { Chart } from '@antv/g2';
import { EventEmitter } from 'node:events';
import { expect, it, vi } from 'vitest';
import { bindTouchTooltip } from '../../src/util/interaction';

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
