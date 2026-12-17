import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ScatterConfig, ScatterDataItem } from '../../src';
import { bindAnnotations } from '../../src/annotation';
import { GPTVis } from '../../src/gpt-vis';
import { parse } from '../../src/syntax/parser';
import { Scatter } from '../../src/vis/scatter';
import { chartOptions, createContainer } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));
vi.mock('@antv/t8', async () => ({ Text: (await import('../helpers/renderers')).MockText }));
vi.mock('../../src/annotation', () => ({ bindAnnotations: vi.fn(() => vi.fn()) }));

const options = { container: {} as HTMLElement, width: 600, height: 400 };

describe('parse - scatter chart', () => {
  it.each([
    ['2', '-3.2e-4', -0.00032],
    ['"001"', '"2025"', '2025'],
  ])('keeps completed points while streaming %s and %s', (first, second, complete) => {
    const chart = new GPTVis({ container: createContainer() });
    const ready = `vis scatter\ndata\n  - x 1\n    y ${first}\n`;
    const next = `  - x -3e1\n    y ${second}`;
    for (let i = 0; i <= next.length; i++) {
      chart.render(ready + next.slice(0, i));
      expect(chartOptions.at(-1).data[0]).toEqual({ x: 1, y: JSON.parse(first) });
    }
    expect(chartOptions.at(-1).data[1]).toEqual({ x: -30, y: complete });
    chart.destroy();
  });

  it('validates completed coordinates without changing public parse results', () => {
    const chart = new GPTVis({ container: createContainer() });
    const start = 'vis scatter\ndata\n  - x 1';
    expect(parse(start).data).toEqual([{ x: 1 }]);
    expect(() => chart.render(`${start}\n  - x 2`)).toThrow('row 1, axis y');
    expect(() => chart.render(`${start}\n    y 2\n  - x 3\n    y "001"`)).toThrow('axis y mixes');
    expect(() => chart.render({ type: 'scatter', data: [{ x: 1 }] })).toThrow('axis y needs');
    chart.destroy();
  });

  it('should parse basic scatter chart', () => {
    const result = parse(`
vis scatter
data
  - x 10
    y 15
  - x 20
    y 25
  - x 30
    y 35
  - x 40
    y 45
    `);

    expect(result.type).toBe('scatter');
    expect(result.data).toEqual([
      { x: 10, y: 15 },
      { x: 20, y: 25 },
      { x: 30, y: 35 },
      { x: 40, y: 45 },
    ]);
  });

  it('should parse scatter chart with title', () => {
    const result = parse(`
vis scatter
data
  - x 25
    y 5000
  - x 35
    y 7000
  - x 45
    y 10000
title 年龄与收入关系
    `);

    expect(result.title).toBe('年龄与收入关系');
  });

  it('should parse scatter chart with group', () => {
    const result = parse(`
vis scatter
data
  - x 10
    y 20
    group A
  - x 15
    y 25
    group A
  - x 20
    y 30
    group B
  - x 25
    y 35
    group B
    `);

    expect(result.data).toEqual([
      { x: 10, y: 20, group: 'A' },
      { x: 15, y: 25, group: 'A' },
      { x: 20, y: 30, group: 'B' },
      { x: 25, y: 35, group: 'B' },
    ]);
  });

  it('parses optional observation size on each row', () => {
    expect(
      parse(`
vis scatter
data
  - x 10
    y 20
    size 3
  - x 20
    y 40
      `),
    ).toMatchObject({
      data: [
        { x: 10, y: 20, size: 3 },
        { x: 20, y: 40 },
      ],
    });
  });

  it('should parse scatter chart with theme', () => {
    const result = parse(`
vis scatter
data
  - x 10
    y 20
theme academy
    `);

    expect(result.theme).toBe('academy');
  });

  it('should parse scatter chart with axisXTitle and axisYTitle', () => {
    const result = parse(`
vis scatter
data
  - x 25
    y 5000
  - x 35
    y 7000
title 年龄与收入关系
axisXTitle 年龄
axisYTitle 收入（元）
    `);

    expect(result.axisXTitle).toBe('年龄');
    expect(result.axisYTitle).toBe('收入（元）');
  });
});

describe('render - scatter theme', () => {
  beforeEach(() => {
    chartOptions.length = 0;
    vi.mocked(bindAnnotations).mockClear();
  });
  it('accepts interface rows in the original config and infers custom annotation fields', () => {
    interface Row {
      x: number;
      y: number;
      population: number;
    }
    const data: Row[] = [{ x: 1, y: 2, population: 10 }];
    const config: ScatterConfig = { data };
    const scatter = Scatter(options);
    scatter.render(config);
    expect(chartOptions.at(-1)?.data).toEqual(data);
    scatter.render({ data, annotations: [{ type: 'centroid', weight: 'population' }] });
    expect(bindAnnotations).toHaveBeenLastCalledWith(
      expect.objectContaining({
        mapping: expect.objectContaining({ data }),
        annotations: [{ type: 'centroid', weight: 'population' }],
      }),
    );
    scatter.destroy();
  });
  it('maps scatter point and component styles', () => {
    Scatter(options).render({
      data: [
        { x: 1, y: 2, group: 'One' },
        { x: 2, y: 3, group: 'Two' },
      ],
      style: {
        axis: { labelFill: '#475569' },
        legend: { itemLabelFill: '#334155' },
        mark: { point: { shape: 'diamond', size: 10 } },
      },
    });

    expect(chartOptions.at(-1)).toMatchObject({
      encode: { x: 'x', y: 'y', color: 'group', size: 10 },
      legend: { color: {} },
      style: {
        shape: 'diamond',
      },
      theme: {
        axis: {
          labelFill: '#475569',
        },
        legendCategory: {
          itemLabelFill: '#334155',
        },
      },
    });
    expect(chartOptions.at(-1)?.scale).not.toHaveProperty('size');
  });

  it('keeps the fixed size and single color when rows have no size or group', () => {
    Scatter(options).render({ data: [{ x: 1, y: 2, count: 100 }] });

    expect(chartOptions.at(-1)?.encode).toEqual({ x: 'x', y: 'y', size: 5 });
    expect(chartOptions.at(-1)?.legend).toBe(false);
    expect(chartOptions.at(-1)?.scale).not.toHaveProperty('size');
    expect(chartOptions.at(-1)?.style.fill).toBeTruthy();
  });

  it('binds area to size and color to group without changing the rows', () => {
    const data = [1, 4, 9].map((size, x) => ({ x, y: 1, size, group: x === 1 ? 'B' : 'A' }));
    const config: ScatterConfig = {
      data,
      style: { palette: ['#a66000', '#225ba7'], mark: { point: { size: 6 } } },
    };
    Scatter(options).render(config);

    const spec = chartOptions.at(-1);
    expect(spec?.data).toBe(data);
    expect(spec?.encode.color).toBe('group');
    expect(spec?.scale).toMatchObject({
      size: { type: 'identity' },
      color: { range: ['#a66000', '#225ba7'] },
    });
    expect(spec?.legend).toEqual({ color: {}, size: false });
    const radii = data.map((row): number => spec?.encode.size(row));
    expect(radii).toEqual([4, 8, 12]);
    expect(radii.map((radius) => (radius / radii[0]) ** 2)).toEqual([1, 4, 9]);
  });

  it('keeps rows with missing or invalid sizes at the ordinary point size', () => {
    const data = [undefined, 1, 100, null, '', '10', 0, -100, NaN, Infinity].map((size, x) =>
      size === undefined ? { x, y: 1 } : { x, y: 1, size },
    ) as ScatterDataItem[];
    Scatter(options).render({ data });

    const spec = chartOptions.at(-1);
    expect(spec?.data).toBe(data);
    expect(data.map(spec?.encode.size)).toEqual([5, 1, 10, 5, 5, 5, 5, 5, 5, 5]);
  });

  it.each([
    [10, 10, undefined],
    [10, 0, undefined],
    [0, NaN, undefined],
  ])('uses the ordinary point size for size values %s, %s and %s', (...sizes) => {
    const data = sizes.map((size, x) => ({ x, y: 1, size }));
    Scatter(options).render({ data, style: { mark: { point: { size: 6 } } } });

    const spec = chartOptions.at(-1);
    expect(spec?.encode.size).toBe(6);
    expect(spec?.scale).not.toHaveProperty('size');
  });

  it.each([
    [undefined, undefined],
    [1, 4],
    [4, 4],
    [0, NaN],
  ])('hides points at an explicit zero pixel size with row sizes %s and %s', (...sizes) => {
    const data = sizes.map((size, x) => ({ x, y: 1, size, group: 'A' }));
    Scatter(options).render({ data, style: { mark: { point: { size: 0 } } } });

    const spec = chartOptions.at(-1);
    expect(spec?.data).toBe(data);
    expect(spec?.encode).toMatchObject({ x: 'x', y: 'y', color: 'group', size: 0 });
    expect(spec?.style).toMatchObject({ visibility: 'hidden', pointerEvents: 'none' });
    expect(spec?.scale).not.toHaveProperty('size');
    expect(spec?.legend).toEqual({ color: {} });
  });
});
