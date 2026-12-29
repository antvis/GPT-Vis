import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../src/syntax/parser';
import { CHART_STYLE_DEFAULTS } from '../../src/util/tokens';
import { Area } from '../../src/vis/area';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));
vi.mock('@antv/component', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  measureTextWidth: (text: string) => text.length * 7.2,
}));

const options = { container: {} as HTMLElement, width: 600, height: 400 };

describe('parse - area chart', () => {
  it('should parse basic area chart', () => {
    const result = parse(`
vis area
data
  - time 1月
    value 23.895
  - time 2月
    value 23.695
  - time 3月
    value 23.655
title 1月到3月股票价格的变化
axisXTitle 月份
axisYTitle 价格
    `);

    expect(result).toEqual({
      type: 'area',
      data: [
        { time: '1月', value: 23.895 },
        { time: '2月', value: 23.695 },
        { time: '3月', value: 23.655 },
      ],
      title: '1月到3月股票价格的变化',
      axisXTitle: '月份',
      axisYTitle: '价格',
    });
  });

  it('should parse stacked area chart', () => {
    const result = parse(`
vis area
data
  - time 2019年
    value 150
    group 北京
  - time 2020年
    value 160
    group 北京
  - time 2019年
    value 100
    group 广州
  - time 2020年
    value 110
    group 广州
stack true
title 城市空气污染指数变化
    `);

    expect(result.stack).toBe(true);
    expect(result.data).toEqual([
      { time: '2019年', value: 150, group: '北京' },
      { time: '2020年', value: 160, group: '北京' },
      { time: '2019年', value: 100, group: '广州' },
      { time: '2020年', value: 110, group: '广州' },
    ]);
  });

  it('should parse area chart with numeric time', () => {
    const result = parse(`
vis area
data
  - time 2015
    value 7200
  - time 2016
    value 3660
  - time 2017
    value 4100
    `);

    expect(result.data).toEqual([
      { time: 2015, value: 7200 },
      { time: 2016, value: 3660 },
      { time: 2017, value: 4100 },
    ]);
  });
});

describe('render - mini area', () => {
  const data = [
    { time: 1, value: 1000 },
    { time: 2, value: 1001 },
  ];

  it('uses the padded lower bound only while rendering a mini area', () => {
    const chart = Area({ ...options, width: 240, height: 96 });
    chart.render({ data, mini: true });
    const mini = chartOptions.at(-1);
    expect(mini).toMatchObject({
      interaction: { tooltip: { series: true } },
      children: [
        { type: 'area', animate: false, tooltip: false },
        { type: 'line', animate: false, tooltip: { items: expect.any(Array) } },
      ],
    });
    expect(mini.children[0].encode.y1()).toBe(999.9);

    chart.render({ data, title: 'Visible' });
    const regular = chartOptions.at(-1);
    expect(regular.children[0].encode?.y1).toBeUndefined();
    expect(regular).toMatchObject({
      title: { title: 'Visible' },
      axis: { x: {}, y: {} },
      interaction: { tooltip: { crosshairs: true } },
      scale: { y: { nice: true } },
      children: [{ type: 'area' }, { type: 'line' }, { type: 'point' }],
    });
    chart.destroy();
  });

  it('keeps every row for stacking while marking only isolated observations', () => {
    const chart = Area(options);
    const series = [
      { time: 1, group: 'A', value: 20 },
      { time: 1, group: 'B', value: 80 },
      { time: 2, group: 'A', value: 30 },
    ];
    chart.render({ mini: true, stack: true, data: series });
    const view = chartOptions.at(-1);
    expect(view.transform).toEqual([{ type: 'stackY' }]);
    expect(view.scale.y.domain).toBeUndefined();
    expect(view.children[0].encode?.y1).toBeUndefined();
    const point = view.children.find(({ type }: { type: string }) => type === 'point');
    expect(point.data).toBeUndefined();
    expect(point.tooltip).toBe(false);
    expect(series.map(point.style.visibility)).toEqual(['hidden', 'visible', 'hidden']);
    chart.destroy();
  });
});

describe('render - area theme', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });

  it('keeps shared crosshairs but removes series highlighting when groups disappear', () => {
    const chart = Area(options);
    const data = [{ time: 'Jan', value: 10 }];
    chart.render({ data: [{ ...data[0], group: 'North' }] });
    const grouped = chartOptions.at(-1).interaction;
    expect(grouped.elementHighlightByColor).toBeDefined();
    const area = chartOptions
      .at(-1)
      .children.find((child: { type: string }) => child.type === 'area');
    expect(area.state.inactive.fillOpacity).toBe(0.07);
    expect(area.state.active.fillOpacity).toBe(Math.min(area.style.fillOpacity + 0.1, 1));

    chart.render({ data });
    const plain = chartOptions.at(-1).interaction;
    for (const child of chartOptions.at(-1).children) expect(child.state).toBeUndefined();
    expect(plain.elementHighlightByColor).toBeUndefined();
    expect(plain.tooltip).toMatchObject({ shared: true, series: true, crosshairs: true });
    expect(grouped.tooltip).toEqual(plain.tooltip);
  });

  it('formats numeric times but leaves category axes alone', () => {
    const value = 71_154_055_238;
    const chart = Area({ ...options, locale: 'zh-CN' });
    chart.render({
      data: [
        { time: 2024, value },
        { time: 2025, value: 2 },
      ],
    });
    expect(chartOptions.at(-1).axis.x.labelFormatter).toBeUndefined();
    expect(chartOptions.at(-1).axis.y.labelFormatter(value)).toBe('711.54亿');
    const data = [{ time: 1234, value: 0.125 }];
    chart.render({ data, axisXFormat: ',d', axisYFormat: '.1%', tooltip: { format: '.4f' } });
    const { axis, children } = chartOptions.at(-1);
    expect(axis.x.labelFormatter(1234)).toBe('1,234');
    expect(axis.y.labelFormatter(0.125)).toBe('12.5%');
    const line = children.find(({ type }: { type: string }) => type === 'line');
    expect(line.tooltip.items[0](data[0]).value).toBe('0.1250');
    chart.render({ data: [{ time: '001234', value }], axisXFormat: ',d' });
    expect(chartOptions.at(-1).axis.x.labelFormatter).toBeUndefined();
    expect(chartOptions.at(-1).axis.y.labelFormatter(value)).toBe('711.54亿');
  });

  it.each([true, false])('dashes only the selected outline with stack=%s', (stack) => {
    const data = [1, 2].flatMap((time) => [
      { time, value: time, group: 'Actual' },
      { time, value: time + 1, group: 'Prior' },
    ]);
    Area(options).render({
      data,
      stack,
      style: { series: { Prior: { line: { type: 'dashed' } } } },
    });
    const [area, line] = chartOptions.at(-1).children;
    expect(area.style).not.toHaveProperty('lineDash');
    expect(area.animate.enter.type).toBe('fadeIn');
    expect(line.style.lineDash([data[0], data[2]])).toEqual([]);
    expect(line.style.lineDash([data[1], data[3]])).toEqual(CHART_STYLE_DEFAULTS.lineDash);
    expect(line.animate.enter.type).toBeTypeOf('function');
  });

  it('dashes a single outline without affecting points or the fill', () => {
    Area(options).render({
      data: [
        { time: 1, value: 2 },
        { time: 2, value: 3 },
      ],
      style: { mark: { line: { type: 'dashed' } } },
    });
    const [area, line, point] = chartOptions.at(-1).children;
    expect(line.style.lineDash).toEqual(CHART_STYLE_DEFAULTS.lineDash);
    expect(line.animate.enter.type).toBe('fadeIn');
    expect(area.style).not.toHaveProperty('lineDash');
    expect(point.style).not.toHaveProperty('lineDash');
  });

  it('maps area styles to its area, line and point children', () => {
    Area(options).render({
      data: [
        { time: 'Jan', value: 10 },
        { time: 'Feb', value: 12 },
      ],
      style: {
        axis: { labelFill: '#475569' },
        mark: {
          area: { shape: 'smooth', fillOpacity: 0.4 },
          line: { shape: 'smooth', lineWidth: 4 },
          point: { shape: 'diamond', size: 8, stroke: '#dc2626' },
        },
      },
    });

    const chart = chartOptions.at(-1);
    expect(chart.theme.axisX).toMatchObject({ labelFill: '#475569' });
    expect(chart.children).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'area',
          style: expect.objectContaining({ fillOpacity: 0.4, shape: 'smooth' }),
        }),
        expect.objectContaining({
          type: 'line',
          style: expect.objectContaining({ lineWidth: 4, shape: 'smooth' }),
        }),
        expect.objectContaining({
          type: 'point',
          encode: expect.objectContaining({ size: 8 }),
          style: expect.objectContaining({ stroke: '#dc2626', shape: 'diamond' }),
        }),
      ]),
    );
  });
});
