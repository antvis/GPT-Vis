import { expect, it, vi } from 'vitest';
import { createMarkPaint } from '../../src/annotation/paint';
import type { G2AnnotationContext } from '../../src/annotation/runtime';

it('clips partial overlays above transformed paint and releases both on redraw and cleanup', () => {
  const clip = { destroy: vi.fn() };
  const layer = { className: 'element', setAttribute: vi.fn(), destroy: vi.fn() };
  const parentNode = { getPosition: () => [10, 20], appendChild: vi.fn() };
  const style: Record<string, string> = { stroke: 'blue' };
  const line = {
    markType: 'line',
    parentNode,
    getLocalBounds: () => ({ min: [0, 0], max: [100, 100] }),
    getAttribute: (key: string) => style[key],
    setAttribute: (key: string, value: string) => (style[key] = value),
    cloneNode: () => layer,
  };
  const scene = { querySelectorAll: () => [line], createElement: vi.fn(() => clip) };
  const context = {
    getCoordinate: () => ({ getSize: () => [100, 100] }),
    getScene: () => scene,
  } as unknown as Pick<G2AnnotationContext<object>, 'getCoordinate' | 'getScene'>;
  const paint = createMarkPaint('fill');
  const track = paint.overlay(['line'], 'red');
  paint.transform((_, base) => (base === 'blue' ? 'green' : 'unexpected'));
  track([
    [
      [20, 10],
      [50, 10],
      [50, 90],
      [20, 90],
    ],
  ]);
  paint.update(context);
  expect(style.stroke).toBe('green');
  expect(scene.createElement).toHaveBeenCalledWith('rect', {
    style: { x: 30, y: 30, width: 30, height: 80, pointerEvents: 'none' },
  });
  expect(layer.className).toBe('');
  expect(layer.setAttribute).toHaveBeenCalledWith('clipPath', clip);
  expect(layer.setAttribute).toHaveBeenCalledWith('stroke', 'red');
  expect(parentNode.appendChild).toHaveBeenCalledWith(layer);

  track([]);
  paint.update(context);
  expect(style.stroke).toBe('green');
  expect(parentNode.appendChild).toHaveBeenCalledTimes(1);
  expect(layer.destroy).toHaveBeenCalledTimes(1);
  expect(clip.destroy).toHaveBeenCalledTimes(1);
  paint.cleanup();
  paint.cleanup();
  expect(style.stroke).toBe('blue');
  expect(layer.destroy).toHaveBeenCalledTimes(1);
  expect(clip.destroy).toHaveBeenCalledTimes(1);
});
