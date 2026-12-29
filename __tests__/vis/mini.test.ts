import { describe, expect, it, vi } from 'vitest';
import { CHART_STYLE_DEFAULTS } from '../../src/util/tokens';
import { createArea } from '../../src/vis/area';
import { createLine, type LineConfig, type LineDataItem } from '../../src/vis/line';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));

const options = { container: {} as HTMLElement, width: 240, height: 96 };

describe.each([
  { type: 'line', create: createLine },
  { type: 'area', create: createArea },
])('mini $type', ({ create }) => {
  function render(
    config: Omit<LineConfig, 'type' | 'annotations'>,
    panel?: Parameters<typeof createLine>[1],
  ) {
    const chart = create(options, panel);
    chart.render({ mini: true, ...config });
    const view = chartOptions.at(-1);
    const line = view.children.find((mark: { type: string }) => mark.type === 'line');
    const points = view.children.find((mark: { type: string }) => mark.type === 'point')?.style;
    chart.destroy();
    return { view, line, tooltip: line.tooltip, points };
  }
  const miniView = (data: LineDataItem[]) => render({ data });

  it('dashes only the selected series without enabling entrance animation', () => {
    const data = [1, 2].flatMap((time) => [
      { time, group: 'Current', value: time + 1 },
      { time, group: 'Prior', value: time },
    ]);
    const { line } = render({ data, style: { series: { Prior: { line: { type: 'dashed' } } } } });
    expect(line.animate).toBe(false);
    expect(line.style.lineDash([data[0], data[2]])).toEqual([]);
    expect(line.style.lineDash([data[1], data[3]])).toEqual(CHART_STYLE_DEFAULTS.lineDash);
  });

  it('fits the data and uses the native tooltip with formatted values', () => {
    const data = [
      { time: 1, value: 1000 },
      { time: 2, value: 1001 },
    ];
    const { view, tooltip, points } = render({ data });
    expect(view).toMatchObject({
      axis: { x: { label: true }, y: { label: true } },
      legend: false,
      title: '',
      animate: false,
      interaction: { tooltip: { series: true, crosshairsY: true, marker: true } },
      scale: { y: { nice: false, zero: false, domain: [999.9, 1001.1] } },
    });
    expect(points).toBeUndefined();
    expect(tooltip.items[0](data[0])).toEqual({ name: 1, value: '1,000' });
  });

  it('honors explicit titles in both layouts', () => {
    const data = [{ time: 1, value: 42 }];
    const config = {
      data,
      title: 'Sales',
      subtitle: 'Daily',
      axisYTitle: 'Orders',
    };
    const { view, tooltip } = render(config);
    expect(view).toMatchObject({
      title: { title: 'Sales', subtitle: 'Daily' },
      paddingTop: 'auto',
      axis: { x: { label: true }, y: { title: 'Orders', label: true } },
    });
    expect(tooltip.items[0](data[0]).name).toBe('Orders');
    expect(render({ ...config, mini: false }).view.axis).toMatchObject({
      x: { title: false },
      y: { title: 'Orders' },
    });
  });

  it('hides the local series legend and preserves shared panel scales', () => {
    const data = [
      { time: 1, group: 'A', value: 10 },
      { time: 2, group: 'B', value: 20 },
    ];
    expect(render({ data }).view.legend).toBe(false);
    expect(render({ data, mini: false }).view.legend).toEqual({ color: {} });
    const y = { domain: [0, 80] as [number, number], nice: false as const, tickCount: 5 };
    const { view } = render(
      { data },
      {
        orientation: 'vertical',
        layout: {},
        y,
        groups: new Map([
          ['A', 0],
          ['B', 1],
        ]),
      },
    );
    expect(view.legend).toBe(false);
    expect(view.scale.y).toEqual(y);
  });

  it('uses independent axis and tooltip formats', () => {
    const data = [
      { time: 1, value: 0.25 },
      { time: 2, value: 0.5 },
    ];
    const { view, tooltip } = render({
      data,
      axisXFormat: '02d',
      axisYFormat: '.0%',
      tooltip: { format: '.1%' },
    });
    expect(view.axis.x.labelFormatter?.(1)).toBe('01');
    expect(view.axis.y.labelFormatter(0.25, 0)).toBe('25%');
    expect(view.axis.y.labelFormatter(0.5, 1)).toBe('50%');
    expect(data.map((d) => tooltip.items[0](d).value)).toEqual(['25.0%', '50.0%']);
  });

  it('shows only isolated observations in mixed series', () => {
    const a = { time: 'Tue', group: 'A', value: 20 };
    const b = { time: 'Tue', group: 'B', value: 80 };
    const next = { ...a, time: 'Wed' };
    const { points } = miniView([a, b]);
    expect([a, b].map(points.visibility)).toEqual(['visible', 'visible']);
    const mixed = miniView([a, b, next]).points;
    expect([a, b, next].map(mixed.visibility)).toEqual(['hidden', 'visible', 'hidden']);
    expect(miniView([a, b, next, { ...b, time: 'Wed' }]).points).toBeUndefined();
  });

  it('labels sparse dates and actual extremes without drawing axes or tick marks', () => {
    const axes = (data: LineDataItem[]) => render({ data }).view.axis;
    const series = Array.from({ length: 14 }, (_, i) => ({
      time: `Day ${i + 1}`,
      value: 100 - i,
    }));
    const { x, y } = axes(series);
    for (const axis of [x, y])
      expect(axis).toMatchObject({ line: false, tick: false, title: false });
    expect(x.tickMethod()).toEqual(['Day 1', 'Day 7', 'Day 14']);
    const numeric = [20, 3, 1, 7, 10].map((time) => ({ time, value: time }));
    expect(axes(numeric).x.tickMethod()).toEqual([1, 7, 20]);
    expect(y.tickMethod(85, 102)).toEqual([87, 100]);
    expect(y.labelFormatter(87, 0)).toBe('87');
    expect(axes(series.slice(0, 1)).y.tickMethod(99, 101)).toEqual([100]);
  });

  it('centers a constant series and keeps a lone observation visible', () => {
    expect(miniView([]).view.scale.y).toMatchObject({ domain: undefined });
    const flat = ['Mon', 'Tue'].map((time) => ({ time, value: -100 }));
    expect(miniView(flat).view.scale).toMatchObject({
      x: { type: 'point' },
      y: { domain: [-101, -99] },
    });
    expect(miniView(flat.slice(0, 1)).points).toBeDefined();
  });
});
