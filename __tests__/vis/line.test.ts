import type * as G2Module from '@antv/g2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../src/syntax/parser';
import { CHART_STYLE_DEFAULTS } from '../../src/util/tokens';
import { Line, type LineConfig } from '../../src/vis/line';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async (importOriginal) => {
  const { stdlib } = await importOriginal<typeof G2Module>();
  const { MockChart } = await import('../helpers/renderers');
  return {
    Chart: class extends MockChart {
      getContext() {
        return { library: stdlib() };
      }
    },
  };
});
vi.mock('@antv/component', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  measureTextWidth: (text: string) => text.length * 7.2,
}));

const options = { container: {} as HTMLElement, width: 600, height: 400 };

describe('parse - line chart', () => {
  it('should parse basic line chart', () => {
    const result = parse(`
vis line
data
  - time 2015年
    value 1700
  - time 2016年
    value 1500
  - time 2017年
    value 1200
title 出生人口变化
axisXTitle 年份
axisYTitle 出生人口（万人）
    `);

    expect(result).toEqual({
      type: 'line',
      data: [
        { time: '2015年', value: 1700 },
        { time: '2016年', value: 1500 },
        { time: '2017年', value: 1200 },
      ],
      title: '出生人口变化',
      axisXTitle: '年份',
      axisYTitle: '出生人口（万人）',
    });
  });

  it('should parse multi-line chart with group field', () => {
    const result = parse(`
vis line
data
  - time 2015年
    value 1700
    group 出生人口
  - time 2015年
    value 965
    group 死亡人口
  - time 2016年
    value 1500
    group 出生人口
  - time 2016年
    value 846
    group 死亡人口
title 出生人口与死亡人口变化
    `);

    expect(result.type).toBe('line');
    expect(result.data).toEqual([
      { time: '2015年', value: 1700, group: '出生人口' },
      { time: '2015年', value: 965, group: '死亡人口' },
      { time: '2016年', value: 1500, group: '出生人口' },
      { time: '2016年', value: 846, group: '死亡人口' },
    ]);
  });

  it('should parse line chart with numeric time values', () => {
    const result = parse(`
vis line
data
  - time 2015
    value 7200
  - time 2016
    value 3660
  - time 2017
    value 4100
axisXTitle year
axisYTitle industrial
    `);

    expect(result.data).toEqual([
      { time: 2015, value: 7200 },
      { time: 2016, value: 3660 },
      { time: 2017, value: 4100 },
    ]);
  });

  it('should parse line chart with style', () => {
    const result = parse(`
vis line
data
  - time Q1
    value 100
  - time Q2
    value 150
theme academy
style
  lineWidth 3
  palette
    - #5B8FF9
    - #61DDAA
    `);

    expect(result.theme).toBe('academy');
    expect(result.style).toEqual({
      lineWidth: 3,
      palette: ['#5B8FF9', '#61DDAA'],
    });
  });
});

describe('render - compact line', () => {
  it('shows a lone point without duplicating its tooltip', () => {
    const chart = Line(options);
    const item = { time: 1, value: 1000, valueLabel: '1,000' };
    chart.render({ data: [item], compact: true });
    const [line, point] = chartOptions.at(-1).children;
    expect(line.tooltip.items[0](item)).toEqual({ name: 1, value: '1,000' });
    expect(point).toMatchObject({ type: 'point', tooltip: false });
    expect(point.style.visibility(item)).toBe('visible');
    chart.destroy();
  });

  it('restores the regular line and its points after a static thumbnail', () => {
    const chart = Line({ ...options, width: 120, height: 28 });
    const data = [
      { time: 1, value: 1000 },
      { time: 2, value: 1001 },
    ];
    chart.render({ data, compact: true, tooltip: false });
    expect(chartOptions.at(-1)).toMatchObject({
      interaction: { tooltip: false },
      children: [{ type: 'line', animate: false, tooltip: false }],
    });

    chart.render({ data, title: 'Visible' });
    expect(chartOptions.at(-1)).toMatchObject({
      title: { title: 'Visible' },
      axis: { x: {}, y: {} },
      interaction: { tooltip: { crosshairs: true } },
      scale: { y: { nice: true } },
      children: [{ type: 'line' }, { type: 'point' }],
    });
    chart.destroy();
  });
});

describe('line dash patterns', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });

  const data = [1, 2].flatMap((time) => [
    { time, group: 'Recent', value: time + 4 },
    { time, group: 'Prior', value: time + 2 },
    { time, group: 'Prior year', value: time },
  ]);

  it('ignores dashed in reusable theme layers', () => {
    Line(options).render({
      data,
      theme: {
        id: 'local-only',
        label: 'Local only',
        // @ts-expect-error Group selectors belong to a chart, not ThemeStyle.
        style: { dashed: true },
        // @ts-expect-error Even chart-specific theme overrides cannot select groups.
        charts: { line: { style: { dashed: ['Recent'] } } },
      },
    });
    expect(chartOptions.at(-1).children[0].style).not.toHaveProperty('lineDash');
  });

  it('matches exact group names in interleaved rows without changing points', () => {
    Line(options).render({ data, style: { dashed: ['Prior', 'missing'] } });
    const [line, point] = chartOptions.at(-1).children;
    expect(line.style.lineDash([data[1], data[4]])).toEqual(CHART_STYLE_DEFAULTS.lineDash);
    expect(line.style.lineDash([data[0], data[3]])).toEqual([]);
    expect(line.style.lineDash([data[2], data[5]])).toEqual([]);
    expect(point.style).not.toHaveProperty('lineDash');
  });

  it('parses quoted group names and applies a list without reordering it by palette', () => {
    const config = parse('vis line\nstyle\n  dashed\n    - "Prior year"\n    - Recent');
    expect(config.style).toEqual({ dashed: ['Prior year', 'Recent'] });
    Line(options).render({ data, style: config.style as LineConfig['style'] });
    const { lineDash } = chartOptions.at(-1).children[0].style;
    const pattern = CHART_STYLE_DEFAULTS.lineDash;
    expect(data.slice(0, 3).map((row) => lineDash([row]))).toEqual([pattern, [], pattern]);
  });

  it('keeps visible gaps on wide square and round strokes', () => {
    Line(options).render({ data, theme: 'pop', style: { dashed: ['Prior'] } });
    const { style } = chartOptions.at(-1).children[0];
    expect(style.lineDash([data[1]])[1]).toBeGreaterThan(style.lineWidth);
    expect(style.lineDash([data[0]])).toEqual([]);

    Line(options).render({ data, style: { dashed: true, mark: { line: { lineWidth: 8 } } } });
    expect(chartOptions.at(-1).children[0].style.lineDash[1]).toBeGreaterThan(8);
  });

  it('supports ungrouped lines, local overrides and non-animated rerenders', () => {
    const rows = [
      { time: 1, value: 1 },
      { time: 2, value: 2 },
    ];
    const chart = Line({
      ...options,
      theme: {
        id: 'test',
        label: 'Test',
        style: { mark: { line: { lineDash: [3, 2] } } },
      },
    });
    chart.render({ data: rows, style: { dashed: true } });
    expect(chartOptions.at(-1).children[0]).toMatchObject({
      style: { lineDash: CHART_STYLE_DEFAULTS.lineDash },
      animate: { enter: { type: 'fadeIn' } },
    });
    chart.render({ data: rows, style: { dashed: ['Prior'] } });
    const line = chartOptions.at(-1).children[0];
    expect(line.style.lineDash(rows)).toEqual([]);
    expect(line.animate).toBe(false);
    chart.render({ data, style: { dashed: false } });
    expect(chartOptions.at(-1).children[0].style.lineDash).toEqual([]);
    chart.render({ data });
    expect(chartOptions.at(-1).children[0].style.lineDash).toEqual([3, 2]);
  });

  it('preserves pathIn by default', () => {
    Line(options).render({ data });
    expect(chartOptions.at(-1).children[0].animate.enter.type).toBe('pathIn');
  });

  it.each([
    { lineDash: [], animation: 'pathIn' },
    { lineDash: [0, 0], animation: 'pathIn' },
    { lineDash: [6, 0], animation: 'pathIn' },
    { lineDash: [6, 0, 4, 0], animation: 'pathIn' },
    { lineDash: [6], animation: 'fadeIn' },
    { lineDash: [6, 0, 4], animation: 'fadeIn' },
    { lineDash: [8, 3], animation: 'fadeIn' },
  ])('uses $animation for explicit lineDash $lineDash', ({ lineDash, animation }) => {
    Line(options).render({
      data,
      theme: 'pop',
      style: { dashed: true, mark: { line: { lineDash } } },
    });
    const line = chartOptions.at(-1).children[0];
    expect(line.style.lineDash).toEqual(lineDash);
    expect(line.animate.enter.type).toBe(animation);
  });

  it('runs G2 enter keyframes per resolved series without overwriting dashes or recalling JS', () => {
    const callback = vi.fn(([row]: typeof data) => (row.group === 'Prior' ? [8] : [6, 0]));
    for (const style of [{ dashed: ['Prior'] }, { mark: { line: { lineDash: callback } } }]) {
      Line(options).render({ data, style });
      const line = chartOptions.at(-1).children[0];
      const { type, ...timing } = line.animate.enter;
      const enter = type(timing);
      for (const row of data.slice(0, 2)) {
        const animate = vi.fn();
        const lineDash = line.style.lineDash([row]);
        enter([{ style: { lineDash }, animate, getTotalLength: () => 100 }], [], {});
        const [frames, options] = animate.mock.calls[0];
        expect(options).toMatchObject(timing);
        if (row.group === 'Prior') {
          expect(frames.map((frame: { opacity: number }) => frame.opacity)).toEqual([0, 1]);
          for (const frame of frames) expect(frame).not.toHaveProperty('lineDash');
        } else {
          expect(frames).toEqual([{ lineDash: [0, 100] }, { lineDash: [100, 0] }]);
        }
      }
    }
    expect(callback).toHaveBeenCalledTimes(2);
  });
});

describe('render - line theme', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });

  it('formats numeric times but leaves category axes alone', () => {
    const value = 71_154_055_238;
    const chart = Line({ ...options, locale: 'zh-CN' });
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

  it('accepts preset names from the constructor, JSON and Syntax on repeated renders', () => {
    const chart = Line({ ...options, theme: 'pop' });
    const data = [{ time: 'Jan', value: 10 }];
    chart.render({ data });
    expect(chartOptions.at(-1).theme.category10[0]).toBe('#ff6aaf');
    chart.render({ data, theme: 'midnight' });
    expect(chartOptions.at(-1).theme).toMatchObject({
      type: 'dark',
      category10: expect.arrayContaining(['#a99aff']),
    });
    chart.render(
      parse('vis line\ntheme candy-pop\ndata\n  - time Jan\n    value 10') as unknown as LineConfig,
    );
    expect(chartOptions.at(-1).theme.category10[0]).toBe('#f6a3cb');
    chart.render({ data });
    expect(chartOptions.at(-1).theme.category10[0]).toBe('#ff6aaf');
    chart.destroy();
  });
  it('uses a reusable theme from construction options and lets local styles override it', () => {
    Line({
      ...options,
      theme: {
        id: 'report',
        label: 'Report',
        baseTheme: 'dark',
        tokens: { lineWidth: 2 },
        style: { mark: { line: { shape: 'smooth' } } },
        charts: { line: { style: { mark: { line: { lineWidth: 4 } } } } },
      },
    }).render({
      data: [{ time: 'Jan', value: 10 }],
      style: { mark: { line: { lineWidth: 6 } } },
    });

    expect(chartOptions.at(-1)).toMatchObject({
      theme: { type: 'dark' },
      children: expect.arrayContaining([
        expect.objectContaining({
          type: 'line',
          style: expect.objectContaining({ lineWidth: 6, shape: 'smooth' }),
        }),
      ]),
    });
  });
  it('maps line styles to its line and point children', () => {
    Line(options).render({
      data: [
        { time: 'Jan', value: 10, group: 'One' },
        { time: 'Feb', value: 12, group: 'One' },
      ],
      style: {
        axis: { labelFill: '#475569' },
        legend: { itemLabelFill: '#334155' },
        mark: {
          line: { shape: 'hv', lineWidth: 4 },
          point: { shape: 'diamond', size: 8 },
        },
      },
    });

    const chart = chartOptions.at(-1);
    expect(chart.theme.axisX).toMatchObject({ labelFill: '#475569' });
    expect(chart.theme.legendCategory).toMatchObject({ itemLabelFill: '#334155' });
    expect(chart.children).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'line',
          style: expect.objectContaining({ lineWidth: 4, shape: 'hv' }),
        }),
        expect.objectContaining({
          type: 'point',
          encode: expect.objectContaining({ size: 8 }),
          style: expect.objectContaining({ shape: 'diamond' }),
        }),
      ]),
    );
  });

  it('maps a view composition background to the native theme', () => {
    const chart = Line({ container: {} as HTMLElement, width: 600, height: 400 });

    chart.render({
      data: [{ time: 'Jan', value: 28 }],
      theme: {
        id: 'background',
        label: 'Background',
        style: { backgroundColor: '#fff4df' },
      },
    });

    expect(chartOptions.at(-1)).toMatchObject({
      type: 'view',
      theme: {
        view: { viewFill: '#fff4df' },
      },
    });
  });

  it.each([false, true])('lets G2 color hollow source points (grouped=%s)', (grouped) => {
    Line(options).render({
      data: [{ time: 'Jan', value: 10, ...(grouped ? { group: 'A' } : {}) }],
      style: { palette: ['#176c74'], mark: { point: { shape: 'hollowCircle', size: 8 } } },
    });
    const point = chartOptions
      .at(-1)
      .children.find(({ type }: { type: string }) => type === 'point');
    expect(point.style).toMatchObject({ shape: 'hollowCircle' });
    expect(point.style).not.toHaveProperty('fill');
    expect(point.style).not.toHaveProperty('stroke');
    expect(chartOptions.at(-1).theme.color).toBe('#176c74');
    expect(point.encode.color).toBe(grouped ? 'group' : undefined);
  });

  it.each(['circle', 'hollowCircle'])(
    'preserves explicit point paint after resolving %s theme rules',
    (shape) => {
      Line(options).render({
        data: [{ time: 'Jan', value: 10 }],
        style: { mark: { point: { shape, stroke: '#176c74', lineWidth: 4, fillOpacity: 0.4 } } },
      });
      const point = chartOptions
        .at(-1)
        .children.find(({ type }: { type: string }) => type === 'point');
      expect(point.style).toMatchObject({
        shape,
        stroke: '#176c74',
        lineWidth: 4,
        fillOpacity: 0.4,
      });
    },
  );
});
