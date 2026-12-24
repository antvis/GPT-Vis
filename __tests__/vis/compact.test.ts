import type { Chart } from '@antv/g2';
import { describe, expect, it, vi } from 'vitest';
import { parse } from '../../src/syntax/parser';
import { getThemeObject } from '../../src/theme/g2';
import { getTrendView } from '../../src/util/component/trend';
import { trendTooltipControls } from '../../src/util/component/trend-tooltip';
import { Area } from '../../src/vis/area';
import { Line } from '../../src/vis/line';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));

const options = { container: {} as HTMLElement, width: 120, height: 28 };
const data = [
  { time: 1, value: 1000 },
  { time: 2, value: 1001 },
];

describe.each([
  ['line', Line],
  ['area', Area],
] as const)('%s compact', (type, create) => {
  it('accepts Syntax and restores the default chart on the next render', () => {
    const chart = create(options);
    const { compact } = parse(`vis ${type}\ncompact true`);
    expect(compact).toBe(true);
    chart.render({ data, compact: compact === true, title: 'Hidden' });
    const mini = chartOptions.at(-1);
    expect(mini).toMatchObject({
      axis: false,
      legend: false,
      title: '',
      animate: false,
      interaction: { tooltip: { series: true, crosshairsY: true, marker: true } },
      scale: { y: { nice: false, zero: false, domain: [999.9, 1001.1] } },
    });
    expect(mini.children.every((m: any) => m.type !== 'point' && !m.animate)).toBe(true);
    const line = mini.children.find((m: { type: string }) => m.type === 'line');
    expect(line.tooltip.items[0]({ ...data[0], valueLabel: '1,000' })).toEqual({
      name: 1,
      value: '1,000',
    });
    if (type === 'area') expect(mini.children[0].encode.y1()).toBe(999.9);
    chart.render({ data, title: 'Visible' });
    expect(chartOptions.at(-1)).toMatchObject({
      title: { title: 'Visible' },
      axis: { x: {}, y: {} },
      interaction: { tooltip: { crosshairs: true } },
      scale: { y: { nice: true } },
      children: expect.arrayContaining([expect.objectContaining({ type: 'point' })]),
    });
    chart.destroy();
  });

  it('can keep table thumbnails entirely static', () => {
    const chart = create(options);
    expect(parse(`vis ${type}\ncompact true\ntooltip false`).tooltip).toBe(false);
    chart.render({ data, compact: true, tooltip: false });
    const view = chartOptions.at(-1);
    expect(view.interaction.tooltip).toBe(false);
    expect(view.children.every((m: { tooltip: boolean }) => m.tooltip === false)).toBe(true);
    chart.destroy();
  });

  it('shows isolated series without removing rows needed for stacking', () => {
    const chart = create(options);
    const a = { time: 'Tue', group: 'A', value: 20 };
    const b = { time: 'Tue', group: 'B', value: 80 };
    const render = (data: (typeof a)[]) => {
      chart.render({ data, compact: true, stack: true });
      return chartOptions.at(-1).children.find((m: { type: string }) => m.type === 'point');
    };
    const single = render([a, b]);
    expect(single.tooltip).toBe(false);
    expect([a, b].map(single.style.visibility)).toEqual(['visible', 'visible']);
    const next = { ...a, time: 'Wed' };
    const mixed = render([a, b, next]);
    expect([a, b, next].map(mixed.style.visibility)).toEqual(['hidden', 'visible', 'hidden']);
    expect(mixed.data).toBeUndefined();
    if (type === 'area') expect(chartOptions.at(-1).transform).toEqual([{ type: 'stackY' }]);
    expect(render([a, b, next, { ...b, time: 'Wed' }])).toBeUndefined();
    chart.destroy();
  });

  it('labels sparse dates and actual extremes without drawing axes or tick marks', () => {
    const chart = create(options);
    const compact = { axisLabels: true };
    expect(parse(`vis ${type}\ncompact\n  axisLabels true`).compact).toEqual(compact);
    const series = Array.from({ length: 14 }, (_, i) => ({
      time: `Day ${i + 1}`,
      value: 100 - i,
      valueLabel: `${100 - i}%`,
    }));
    chart.render({ compact, data: series });
    const { x, y } = chartOptions.at(-1).axis;
    for (const axis of [x, y])
      expect(axis).toMatchObject({ line: false, tick: false, title: false });
    expect(x.tickMethod()).toEqual(['Day 1', 'Day 7', 'Day 14']);
    expect(y.tickMethod()).toEqual([87, 100]);
    expect(y.labelFormatter(87, 0)).toBe('87%');
    chart.render({ compact, data: series.slice(0, 1) });
    expect(chartOptions.at(-1).axis.y.tickMethod()).toEqual([100]);
    chart.destroy();
  });

  it('centers a constant series and keeps a lone observation visible', () => {
    const chart = create(options);
    chart.render({ compact: true, data: [] });
    expect(chartOptions.at(-1).scale.y.domain).toBeUndefined();
    const flat = ['Mon', 'Tue'].map((time) => ({ time, value: -100 }));
    chart.render({ compact: true, data: flat });
    expect(chartOptions.at(-1).scale).toMatchObject({
      x: { type: 'point' },
      y: { domain: [-101, -99] },
    });
    chart.render({ compact: true, data: flat.slice(0, 1) });
    expect(chartOptions.at(-1).children.at(-1).type).toBe('point');
    chart.destroy();
  });
});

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
  const config = { data, compact: { axisLabels: true } };
  const { bind } = getTrendView('area', config, options, getThemeObject('area').theme);
  const cleanup = bind!(chart);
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
  cleanup?.();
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
  const cleanup = getTrendView(
    'line',
    { data, compact: true },
    options,
    getThemeObject('line').theme,
  ).bind!(chart);
  const show = on.mock.calls.find(([name]) => name === 'tooltip:show')![1];
  show({ nativeEvent: true, data: { data: { x: 1 } } });
  expect(doc.body.appendChild).toHaveBeenCalledWith(tip);
  expect(tip.style).toMatchObject({ position: 'fixed', top: '54px' });
  cleanup?.();
  expect(host.appendChild).toHaveBeenCalledWith(tip);
  expect(doc.removeEventListener).toHaveBeenCalledWith('scroll', expect.any(Function), true);
});

it('lets the stacked area determine its own extent and baseline', () => {
  const chart = Area(options);
  chart.render({ compact: true, stack: true, data: data.map((d) => ({ ...d, group: 'A' })) });
  const view = chartOptions.at(-1);
  expect(view.transform).toEqual([{ type: 'stackY' }]);
  expect(view.scale.y.domain).toBeUndefined();
  expect(view.children[0].encode?.y1).toBeUndefined();
  chart.destroy();
});
