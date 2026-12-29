import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ScatterConfig, ScatterDataItem } from '../../src';
import { bindAnnotations } from '../../src/annotation';
import { GPTVis } from '../../src/gpt-vis';
import { parse } from '../../src/syntax/parser';
import { Scatter } from '../../src/vis/scatter';
import { chartOptions, createContainer } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));
vi.mock('@antv/t8', async () => ({ Text: (await import('../helpers/renderers')).MockText }));
vi.mock(import('../../src/annotation'), async (original) => ({
  ...(await original()),
  bindAnnotations: vi.fn(() => vi.fn()),
}));

const options = { container: {} as HTMLElement, width: 600, height: 400 };

beforeEach(() => {
  chartOptions.length = 0;
  vi.mocked(bindAnnotations).mockClear();
});

describe('parse - scatter chart', () => {
  it('waits for the suffix of a numeric-looking category but validates terminated numbers', () => {
    const chart = new GPTVis({ container: createContainer() });
    const start = 'vis scatter\ndata\n  - x 1\n    y A\n  - x 2\n    y ';
    for (const prefix of ['2', '20', '202', '2025']) {
      chart.render(start + prefix);
      expect(chartOptions.at(-1).data).toEqual([{ x: 1, y: 'A' }]);
    }
    chart.render(`${start}2025Q1`);
    expect(chartOptions.at(-1).data[1]).toEqual({ x: 2, y: '2025Q1' });
    expect(() => chart.render(`${start}2025\n`)).toThrow('axis y mixes');
    chart.destroy();
  });

  it.each(['title Done', 'style\n  backgroundColor #fff'])(
    'validates missing coordinates before %s',
    (suffix) => {
      const chart = new GPTVis({ container: createContainer() });
      expect(() => chart.render(`vis scatter\ndata\n  - x 1\n    y 2\n  - x 3\n${suffix}`)).toThrow(
        'row 2, axis y',
      );
      chart.destroy();
    },
  );
  it('defers only the unfinished trailing point when rendering scatter Syntax', () => {
    const chart = new GPTVis({ container: createContainer() });
    const partial = 'vis scatter\ndata\n  - x 1\n    y 2\n  - x 3\n    y -';
    expect(parse(partial).data).toEqual([
      { x: 1, y: 2 },
      { x: 3, y: '-' },
    ]);
    chart.render(partial);
    expect(chartOptions.at(-1).data).toEqual([{ x: 1, y: 2 }]);
    chart.render(`${partial}4`);
    expect(chartOptions.at(-1).data).toEqual([
      { x: 1, y: 2 },
      { x: 3, y: -4 },
    ]);
    chart.destroy();
  });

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

  it('does not defer a quoted category, a terminated value, or a JSON point after Syntax', () => {
    const chart = new GPTVis({ container: createContainer() });
    const start = 'vis scatter\ndata\n  - x 1\n    y 2\n  - x 3\n    y ';
    chart.render(`${start}-`);
    expect(() => chart.render(`${start}"-"`)).toThrow('axis y mixes');
    expect(() => chart.render(`${start}-\n`)).toThrow('axis y mixes');
    expect(() => chart.render(parse(`${start}-`))).toThrow('axis y mixes');
    chart.render('vis scatter\ndata\n  - x 1\n    y "-"');
    expect(chartOptions.at(-1).data).toEqual([{ x: 1, y: '-' }]);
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

describe('render - scatter coordinates and labels', () => {
  it('uses a band for numeric-looking category names and retains the source fields', () => {
    interface Row {
      x: number;
      y: string;
      label?: string | null;
    }
    const data: Row[] = [
      { y: '001', x: 0.425, label: 'Strong' },
      { y: '1', x: 0, label: null },
      { y: '002', x: 0.1, label: '' },
    ];
    const config: ScatterConfig<Row> = {
      data,
      label: { format: '.0%' },
    };
    Scatter(options).render(config);
    const spec = chartOptions.at(-1);
    expect(spec).not.toHaveProperty('coordinate');
    expect(spec).toMatchObject({
      type: 'point',
      encode: { x: 'x', y: 'y' },
      scale: { y: { type: 'band' } },
    });
    expect(spec.data[0]).toBe(data[0]);
    expect(data.map(spec.labels[0].text)).toEqual(['Strong', '0%', '']);
    expect(bindAnnotations).toHaveBeenLastCalledWith(
      expect.objectContaining({
        mapping: { x: 'x', y: 'y', series: undefined, data },
      }),
    );
  });

  it('formats categorical scatter values without changing category keys', () => {
    const row = { x: 12_345, y: '001' };
    Scatter({ ...options, locale: 'zh-CN' }).render({
      data: [row],
      axisYFormat: 'd',
      label: true,
      tooltip: { format: ',.1f' },
    });
    const { axis, labels, tooltip } = chartOptions.at(-1);
    expect(axis.x.labelFormatter(row.x)).toBe('1.23万');
    expect(axis.y.labelFormatter).toBeUndefined();
    expect(labels[0].text(row)).toBe('1.23万');
    expect(tooltip.title(row)).toBe('001');
    expect(tooltip.items[0](row)).toEqual({ name: 'x', value: '12,345.0' });
  });

  it('uses independent scatter axes and one tooltip format for both channels', () => {
    Scatter(options).render({
      data: [{ x: 0.25, y: 20 }],
      axisXFormat: '.0%',
      axisYFormat: '+d',
      tooltip: { format: '.2f' },
    });
    const { axis, tooltip } = chartOptions.at(-1);
    expect(axis.x.labelFormatter(0.25)).toBe('25%');
    expect(axis.y.labelFormatter(20)).toBe('+20');
    expect(tooltip.items[0].valueFormatter(0.25)).toBe('0.25');
    expect(tooltip.items[1].valueFormatter(20)).toBe('20.00');
  });

  it('passes the group mapping and category axis titles to the renderer', () => {
    const data = [
      { y: 'Pair', x: -2, group: 'B' },
      { y: 'Pair', x: 4, group: 'A' },
    ];
    Scatter(options).render({
      data,
      axisXTitle: 'Conversion',
      axisYTitle: 'Cohort',
      annotations: [{ type: 'dumbbell' }],
    });
    expect(chartOptions.at(-1).axis).toMatchObject({
      x: { title: 'Conversion' },
      y: { title: 'Cohort', labelWordWrap: true },
    });
    expect(bindAnnotations).toHaveBeenLastCalledWith(
      expect.objectContaining({ mapping: { x: 'x', y: 'y', series: 'group', data } }),
    );
  });

  it('rejects mixed and invalid category data without rendering a partial graph', () => {
    const scatter = Scatter(options);
    const rows = [
      { x: 2024, y: 2 },
      { x: '2025', y: 2 },
    ];
    expect(() => scatter.render({ data: rows } as never)).toThrow(
      'row 2, axis x needs a finite number; put categories on y',
    );
    expect(() =>
      scatter.render({
        data: [
          { x: 1, y: 3 },
          { x: 2, y: '003' },
        ],
      } as never),
    ).toThrow('row 2, axis y mixes numbers and strings');
    expect(() => scatter.render({ data: [{ x: 1, y: NaN }] })).toThrow(
      'row 1, axis y needs a finite number or a string',
    );
    expect(() => scatter.render({ data: [{ x: 'A', y: 'B' }] } as never)).toThrow(
      'axis x needs a finite number; put categories on y',
    );
    expect(chartOptions).toHaveLength(0);
  });

  it('preserves numeric rows that also carry category and value as business fields', () => {
    const data = [{ x: 1, y: 2, category: 'A', value: 9 }];
    Scatter(options).render({ data });
    expect(chartOptions.at(-1).encode).toEqual({ x: 'x', y: 'y', size: 5 });
  });

  it('infers the only numeric axis and skips annotations with no compatible axis', () => {
    const scatter = Scatter(options);
    const data = [{ y: 'A', x: 2 }];
    const implicit = { type: 'mean' };
    scatter.render({
      data,
      annotations: [
        implicit,
        { type: 'target', target: 3 },
        { type: 'median', axis: 'x' },
        { type: 'mean', axis: 'y' },
        { type: 'centroid' },
        { type: 'trendLine' },
        {
          type: 'target',
          data: [
            { x: 2, y: 'A' },
            { x: 3, y: 'B' },
          ],
        },
      ],
    } as never);
    expect(bindAnnotations).toHaveBeenLastCalledWith(
      expect.objectContaining({
        annotations: [
          { type: 'mean', axis: 'x' },
          { type: 'target', target: 3, axis: 'x' },
          { type: 'median', axis: 'x' },
        ],
      }),
    );
    expect(implicit).toEqual({ type: 'mean' });
    scatter.render({
      data: [{ x: 1, y: 2 }],
      annotations: [{ type: 'mean' }, { type: 'dumbbell' }],
    } as never);
    expect(bindAnnotations).toHaveBeenLastCalledWith(
      expect.objectContaining({ annotations: [{ type: 'mean' }] }),
    );
  });

  it('formats explicit numeric labels and defaults to Y without changing coordinates or tooltip', () => {
    const data = [
      { x: 1, y: 9, label: 0.125 },
      { x: 2, y: 0.2 },
      { x: 3, y: 1, label: 0 },
    ];
    Scatter(options).render({ data, label: { format: '.1%' } });
    const spec = chartOptions.at(-1);
    expect(spec.encode).toEqual({ x: 'x', y: 'y', size: 5 });
    expect(spec.data.map(spec.labels[0].text)).toEqual(['12.5%', '20.0%', '0.0%']);
    expect(spec.tooltip.items.map(({ channel }: { channel: string }) => channel)).toEqual([
      'x',
      'y',
    ]);
  });

  it('falls back to the numeric coordinate for invalid labels from untyped data', () => {
    const scatter = Scatter(options);
    for (const y of [0.25, 'A']) {
      const data = [null, true, false, {}, NaN, Infinity, -Infinity].map((label) => ({
        x: 0.5,
        y,
        label,
      }));
      scatter.render({ data: data as never, label: { format: '.0%' } });
      const spec = chartOptions.at(-1);
      expect(data.map(spec.labels[0].text)).toEqual(data.map(() => (y === 'A' ? '50%' : '25%')));
    }
  });

  it('does not enable labels just because a data row has label text', () => {
    const scatter = Scatter(options);
    const data = [{ x: 1, y: 9, label: 'Show only on request' }];
    scatter.render({ data });
    expect(chartOptions.at(-1).labels).toBeUndefined();
    scatter.render({ data, label: false });
    expect(chartOptions.at(-1).labels).toEqual([]);
  });
});

describe('render - scatter theme', () => {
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

  it.each([
    ['point', '#176c74', '#fff'],
    ['hollow', 'transparent', '#176c74'],
    ['plus', 'transparent', '#176c74'],
  ])('keeps the data color on hover for %s points', (shape, fill, stroke) => {
    Scatter(options).render({ data: [{ x: 1, y: 2 }], style: { mark: { point: { shape } } } });
    const { active } = chartOptions.at(-1).state;
    expect(active.stroke({}, 0, [], { style: { fill, stroke } })).toBe('#176c74');
  });

  it('keeps the fixed size and single color when rows have no size or group', () => {
    Scatter(options).render({
      data: [{ x: 1, y: 2, count: 100 }],
      style: { palette: ['#176c74'] },
    });

    expect(chartOptions.at(-1)?.encode).toEqual({ x: 'x', y: 'y', size: 5 });
    expect(chartOptions.at(-1)?.legend).toBe(false);
    expect(chartOptions.at(-1)?.scale).not.toHaveProperty('size');
    expect(chartOptions.at(-1)?.theme.color).toBe('#176c74');
    expect(chartOptions.at(-1)?.style).not.toHaveProperty('fill');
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
