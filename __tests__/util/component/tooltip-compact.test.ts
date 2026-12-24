import type { Chart } from '@antv/g2';
import { expect, it, vi } from 'vitest';
import { createCompactTooltipPlacement } from '../../../src/util/component/tooltip-compact';

it('pins the native tooltip to the opposite plot edge and keeps both axes clear', () => {
  const tip = { style: {}, offsetWidth: 60, offsetHeight: 24 };
  const center = [40, 43];
  const marker = { getBounds: () => ({ center }) };
  const chart = {
    getContainer: () => ({ clientWidth: 250, clientHeight: 90, querySelector: () => tip }),
    getContext: () => ({
      canvas: { getRoot: () => ({ querySelector: () => marker }) },
      views: [{ layout: { paddingLeft: 40, paddingTop: 4, innerWidth: 200, innerHeight: 80 } }],
    }),
  } as unknown as Chart;
  const placement = createCompactTooltipPlacement(chart);
  placement.position();
  expect(tip.style).toEqual({ top: '60px', left: '40px' });
  center.splice(0, 2, 240, 45);
  placement.position();
  expect(tip.style).toEqual({ top: '4px', left: '180px' });
  tip.offsetHeight = 88;
  placement.position();
  expect(tip.style).toEqual({ top: '2px', left: '174px' });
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
  const chart = {
    getContainer: () => host,
    getContext: () => ({
      canvas: {
        getRoot: () => ({ querySelector: () => ({ getBounds: () => ({ center: [80, 40] }) }) }),
      },
      views: [{ layout: { innerWidth: 220, innerHeight: 46 } }],
    }),
  } as unknown as Chart;
  const placement = createCompactTooltipPlacement(chart);
  placement.position();
  expect(doc.body.appendChild).toHaveBeenCalledWith(tip);
  expect(tip.style).toMatchObject({ position: 'fixed', top: '54px' });
  placement.restore();
  expect(host.appendChild).toHaveBeenCalledWith(tip);
  expect(doc.removeEventListener).toHaveBeenCalledWith('scroll', expect.any(Function), true);
});
