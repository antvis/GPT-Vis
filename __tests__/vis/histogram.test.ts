import type * as G2Module from '@antv/g2';
import { stdlib } from '@antv/g2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GPTVis } from '../../src/gpt-vis';
import { parse } from '../../src/syntax/parser';
import { Histogram, type HistogramConfig } from '../../src/vis/histogram';
import { chartOptions, MockChart } from '../helpers/renderers';

vi.mock('@antv/t8', async () => ({ Text: (await import('../helpers/renderers')).MockText }));
vi.mock('@antv/g2', async (importOriginal) => {
  const actual = await importOriginal<typeof G2Module>();
  const { MockChart } = await import('../helpers/renderers');
  return {
    ...actual,
    Chart: class extends MockChart {
      children = [];
      getContext() {
        return { library: actual.stdlib() };
      }
    },
  };
});

const options = { container: {} as HTMLElement, width: 600, height: 400 };

describe('parse - histogram chart', () => {
  it('should parse basic histogram chart with flat number array', () => {
    const result = parse(`
vis histogram
data
  - 78
  - 88
  - 60
  - 100
  - 95
binNumber 5
title 成绩分布
    `);

    expect(result.type).toBe('histogram');
    expect(result.data).toEqual([78, 88, 60, 100, 95]);
    expect(result.binNumber).toBe(5);
    expect(result.title).toBe('成绩分布');
  });

  it('should parse histogram chart with decimal values', () => {
    const result = parse(`
vis histogram
data
  - 1.2
  - 3.4
  - 3.7
  - 4.3
  - 5.2
  - 5.8
  - 6.1
axisXTitle 花瓣大小分布
axisYTitle 花瓣分布数量
    `);

    expect(result.data).toEqual([1.2, 3.4, 3.7, 4.3, 5.2, 5.8, 6.1]);
    expect(result.axisXTitle).toBe('花瓣大小分布');
    expect(result.axisYTitle).toBe('花瓣分布数量');
  });

  it('should parse histogram chart with theme', () => {
    const result = parse(`
vis histogram
data
  - 20
  - 25
  - 30
  - 35
theme academy
    `);

    expect(result.data).toEqual([20, 25, 30, 35]);
    expect(result.theme).toBe('academy');
  });

  it('should parse histogram chart with style', () => {
    const result = parse(`
vis histogram
data
  - 10
  - 20
  - 30
style
  backgroundColor #f5f5f5
  palette
    - #5B8FF9
    `);

    expect(result.data).toEqual([10, 20, 30]);
    expect(result.style).toEqual({
      backgroundColor: '#f5f5f5',
      palette: ['#5B8FF9'],
    });
  });

  it('parses zero separation from Syntax', () => {
    expect(
      parse(`
vis histogram
data
  - 0
  - 1
  - 4
separateZero true
`),
    ).toEqual({
      type: 'histogram',
      data: [0, 1, 4],
      separateZero: true,
    });
  });

  it('parses target-count binning from Syntax', () => {
    expect(
      parse(`
vis histogram
data
  - -5
  - 12
bin
  mode targetCount
  count 4
`),
    ).toMatchObject({ bin: { mode: 'targetCount', count: 4 } });
  });

  it('parses fixed-width binning and threshold colors from Syntax', () => {
    expect(
      parse(`
vis histogram
data
  - -5
  - 12
bin
  mode fixedWidth
  width 20
  boundary 5
binColor
  thresholds
    - 0
    - 20
style
  palette
    - #aabbcc
    - #ccddaa
    - #88aa22
`),
    ).toEqual({
      type: 'histogram',
      data: [-5, 12],
      bin: { mode: 'fixedWidth', width: 20, boundary: 5 },
      binColor: { thresholds: [0, 20] },
      style: { palette: ['#aabbcc', '#ccddaa', '#88aa22'] },
    });
  });

  it('still parses legacy fixed-width binning from Syntax', () => {
    expect(
      parse(`
vis histogram
data
  - -5
  - 12
bin
  step 20
  boundary 5
`),
    ).toMatchObject({ bin: { step: 20, boundary: 5 } });
  });
});

// Evaluate the configured transform using G2's own reducer and bin boundaries.
async function automaticBins(mark: (typeof chartOptions)[number]) {
  const { data, encode, transform } = mark;
  const { y, thresholds } = transform[0];
  const binX = stdlib()['transform.binX']({ y, thresholds });
  return binX(
    data.map((_: unknown, i: number) => i),
    {
      data,
      encode: {
        x: { type: 'column', value: data.map(encode.x) },
        color: { type: 'column', value: data.map(encode.color) },
      },
    },
    {},
  );
}

async function binCounts(mark: (typeof chartOptions)[number]) {
  const [, result] = await automaticBins(mark);
  return (result.encode?.y as { value: number[] }).value;
}

function linearScale(domain: [number, number]) {
  return stdlib()['scale.linear']({ domain, range: [0, 1] });
}

describe('render - histogram', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });
  it('applies interval and axis styles', () => {
    Histogram(options).render({
      data: [1, 2, 3],
      style: {
        axis: { gridStroke: '#7c3aed' },
        mark: { interval: { shape: 'hollow', lineWidth: 3 } },
      },
    });

    expect(chartOptions.at(-1)).toMatchObject({
      style: { lineWidth: 3, shape: 'hollow' },
      theme: {
        axis: {
          gridStroke: '#7c3aed',
        },
      },
    });
  });

  it('keeps the legacy bin transform and includes zeros by default', async () => {
    Histogram(options).render({ data: [0, 0, 1, 4], binNumber: 2, separateZero: false });
    const mark = chartOptions.at(-1);
    expect(mark).toMatchObject({
      type: 'interval',
      transform: [{ type: 'binX', y: 'count', thresholds: 2 }, { type: expect.any(Function) }],
    });
    expect(mark.data.map(mark.encode.x)).toEqual([0, 0, 1, 4]);
    expect((await binCounts(mark)).reduce((sum, frequency) => sum + frequency, 0)).toBe(4);
  });

  it('orders interval bins by value for unsorted samples', async () => {
    Histogram(options).render({ data: [78, 88, 60, 100, 95], binNumber: 5 });
    const mark = chartOptions.at(-1);
    const [, orderBins] = mark.transform;
    const [, { scale }] = orderBins.type()(...(await automaticBins(mark)));
    expect(scale.x.domain).toEqual([60, 70, 80, 90, 100, 110]);
  });

  it('uses the same G2 bins for targetCount and legacy binNumber', async () => {
    const data = [-3, 0, 0, 1, 1, 2, 5];
    const histogram = Histogram(options);
    histogram.render({ data, binNumber: 3 });
    const legacy = chartOptions.at(-1);
    histogram.render({ data, bin: { mode: 'targetCount', count: 3 } });
    const current = chartOptions.at(-1);
    expect(legacy.type).toBe('interval');
    expect(current).toMatchObject({
      type: 'rect',
      scale: { x: { type: 'linear' } },
      transform: [{ type: 'binX', y: 'count', thresholds: 3 }],
    });
    expect(await automaticBins(current)).toEqual(await automaticBins(legacy));
  });

  it.each([1, 1_000])('counts all observations at the targetCount limit %d', async (count) => {
    const data = [0, 0, 0.5, 1];
    Histogram(options).render({ data, bin: { mode: 'targetCount', count } });
    const mark = chartOptions.at(-1);
    expect(mark.transform).toEqual([{ type: 'binX', y: 'count', thresholds: count }]);
    expect((await binCounts(mark)).reduce((sum, frequency) => sum + frequency, 0)).toBe(
      data.length,
    );
  });

  it('preserves the legacy binNumber path above the targetCount limit', () => {
    Histogram(options).render({ data: [0, 1], binNumber: 1_001 });
    expect(chartOptions.at(-1)).toMatchObject({
      type: 'interval',
      transform: [{ type: 'binX', y: 'count', thresholds: 1_001 }, { type: expect.any(Function) }],
    });
  });

  it.each([undefined, 3])(
    'partitions mixed-sign observations exactly once (%s bins)',
    async (count) => {
      const data = [-3, -0, -0.1, 0, 0.1, 0, 1, 1, 5];
      Histogram(options).render({
        data,
        bin: count === undefined ? undefined : { mode: 'targetCount', count },
        separateZero: true,
      });
      const {
        children: [bins, zeros],
      } = chartOptions.at(-1);
      expect(bins).toMatchObject({
        type: 'rect',
        scale: { x: { type: 'linear' } },
      });
      expect(bins.data.map(bins.encode.x)).toEqual([-3, -0.1, 0.1, 1, 1, 5]);
      expect(zeros).toMatchObject({
        type: 'link',
        data: [{ value: 0, count: 3 }],
        scale: { x: { type: 'linear' } },
      });
      expect(
        (await binCounts(bins)).reduce((sum, frequency) => sum + frequency, zeros.data[0].count),
      ).toBe(data.length);
      expect(data).toContain(-0);
    },
  );

  it('draws the zero marker and its labeled end cap without a bin for all-zero data', () => {
    Histogram(options).render({ data: [0, -0, 0], separateZero: true });
    const [stem, cap] = chartOptions.at(-1).children;
    expect(chartOptions.at(-1).children).toHaveLength(2);
    expect(stem).toMatchObject({ type: 'link', data: [{ value: 0, count: 3 }] });
    expect(cap).toMatchObject({
      type: 'point',
      style: { shape: 'circle', fill: stem.style.stroke },
      tooltip: false,
    });
    expect(cap.data).toBe(stem.data);
    expect(cap.scale.x).toEqual(stem.scale.x);
    expect(cap.labels[0].text()).toBe('Zeros: 3');
  });

  it('enables collision-aware zero labels in a dark chart with only negative bins', () => {
    Histogram({ ...options, locale: 'zh-CN' }).render({
      data: [-20, -5, 0, 0, 0],
      separateZero: true,
      bin: { mode: 'fixedWidth', width: 10 },
      theme: 'dark',
    });
    const {
      children: [, stem, cap],
      insetTop,
      theme,
    } = chartOptions.at(-1);
    expect(stem.style.stroke).not.toBe(theme.label.fill);
    expect(insetTop).toBe(24);
    expect(cap.labels[0].transform).toEqual([{ type: expect.any(Function) }]);
    expect(cap.labels[0].text()).toBe('零值：3');
  });

  it.each([
    ['default', '#667085'],
    ['dark', '#A7AFBE'],
    ['paper', '#706b60'],
    ['midnight', '#a8b8d0'],
    [
      {
        id: 'neutral',
        label: 'Neutral',
        tokens: { colorNeutral: '#386773', colorTextSecondary: '#665c53' },
      },
      '#386773',
    ],
    [{ id: 'secondary', label: 'Secondary', tokens: { colorTextSecondary: '#665c53' } }, '#665c53'],
  ] satisfies [HistogramConfig['theme'], string][])(
    'uses the theme color for the zero stem and cap (%j)',
    (theme, color) => {
      const palette = ['#113322', '#224433'];
      Histogram(options).render({
        data: [0, 4, 20],
        theme,
        separateZero: true,
        bin: { mode: 'fixedWidth', width: 5 },
        binColor: { thresholds: [10] },
        style: { palette },
      });
      const [bins, stem, cap] = chartOptions.at(-1).children;
      expect(stem.style.stroke).toBe(color);
      expect(cap.style.fill).toBe(color);
      expect(bins.scale.color.range).toEqual(palette);
    },
  );

  it('adds no zero marker for valid nonzero samples', async () => {
    Histogram(options).render({ data: [0.01, 1, 3], separateZero: true });
    const mark = chartOptions.at(-1);
    expect(mark.type).toBe('rect');
    expect(mark.data.map(mark.encode.x)).toEqual([0.01, 1, 3]);
    expect((await binCounts(mark)).reduce((sum, frequency) => sum + frequency, 0)).toBe(3);
  });

  it('draws a nonzero-width automatic bin when only one distinct nonzero value remains', () => {
    Histogram(options).render({ data: [0, 1, 0, 1, 1], separateZero: true });
    const [bin, zeros] = chartOptions.at(-1).children;
    expect(bin).toMatchObject({ type: 'rect', transform: [] });
    expect(bin.data).toEqual([{ x: 0.95, x1: 1.05, count: 3 }]);
    expect(zeros.data).toEqual([{ value: 0, count: 2 }]);
  });

  it('keeps the legacy automatic bin for a constant series without continuous options', async () => {
    Histogram(options).render({ data: [1, 1, 1], binNumber: 4 });
    const mark = chartOptions.at(-1);
    expect(mark).toMatchObject({ type: 'interval' });
    expect(await binCounts(mark)).toEqual([3]);
  });

  const invalid = [undefined, NaN, Infinity, -Infinity, null, '0', false].concat(
    new Array<undefined>(1),
  );

  it.each([{ data: [] }, { data: invalid }])(
    'draws no marks for empty or invalid-only input %#',
    async ({ data }) => {
      Histogram(options).render({
        data: data as number[],
        separateZero: true,
        annotations: [{ type: 'thresholdX', threshold: 0 }],
      });
      const mark = chartOptions.at(-1);
      expect(mark).toMatchObject({ type: 'rect', data: [] });
      expect(await binCounts(mark)).toEqual([]);
    },
  );

  it('ignores invalid samples without counting them as zeros', () => {
    Histogram(options).render({ data: [...invalid, 0, 1] as number[], separateZero: true });
    const { children } = chartOptions.at(-1);
    expect(children[0].data).toEqual([{ x: 0.95, x1: 1.05, count: 1 }]);
    expect(children[1].data).toEqual([{ value: 0, count: 1 }]);
  });

  it('uses stable half-open boundaries and counts only occupied bins', () => {
    Histogram(options).render({
      data: [-16, -15, -1, 0, -0, 5, 24.99, 25, 5_000_000_005],
      separateZero: true,
      bin: { mode: 'fixedWidth', width: 20, boundary: 5 },
    });
    const [bins, zeros] = chartOptions.at(-1).children;
    expect(bins).toMatchObject({
      type: 'rect',
      data: [
        { x: -35, x1: -15, count: 1 },
        { x: -15, x1: 5, count: 2 },
        { x: 5, x1: 25, count: 2 },
        { x: 25, x1: 45, count: 1 },
        { x: 5_000_000_005, x1: 5_000_000_025, count: 1 },
      ],
      encode: { x: 'x', x1: 'x1' },
      transform: [],
    });
    expect(zeros.data).toEqual([{ value: 0, count: 2 }]);
  });

  it.each([undefined, 5])('keeps legacy step aligned with fixedWidth (boundary %s)', (boundary) => {
    const data = [-15, -1, 0, 5, 24.99, 25];
    const histogram = Histogram(options);
    histogram.render({ data, bin: { step: 20, boundary } });
    const legacy = chartOptions.at(-1);
    histogram.render({ data, bin: { mode: 'fixedWidth', width: 20, boundary } });
    const current = chartOptions.at(-1);
    expect(legacy).toMatchObject({ type: 'rect', data: current.data });
  });

  it('uses decimal edges without rounding samples across them', () => {
    Histogram(options).render({
      data: [-0.1, -Number.EPSILON, 0.29999999999999993, 0.3],
      bin: { mode: 'fixedWidth', width: 0.1 },
    });
    expect(chartOptions.at(-1).data).toEqual([
      { x: -0.1, x1: 0, count: 2 },
      { x: 0.2, x1: 0.3, count: 1 },
      { x: 0.3, x1: 0.4, count: 1 },
    ]);
  });

  it('assigns a whole bin to a color by its center, with equality in the upper range', () => {
    Histogram({ ...options, locale: 'zh-CN' }).render({
      data: [2, 4, 8, 22, 34, 45],
      bin: { mode: 'fixedWidth', width: 20 },
      binColor: { thresholds: [10, 40] },
      style: { palette: ['#c15745', '#189058', '#2266bb'] },
    });
    const { data, transform, legend, scale, interaction } = chartOptions.at(-1);
    const encoded = {
      x: { value: data.map((row: { x: number }) => row.x) },
      x1: { value: data.map((row: { x1: number }) => row.x1) },
      y: { value: data.map((row: { count: number }) => row.count) },
    };
    const [index, colored] = transform[0].type()([0, 1, 2], { data, encode: encoded });
    expect(index).toEqual([0, 1, 2]);
    expect(colored.data).toBe(data);
    expect(colored.encode).toMatchObject({
      ...encoded,
      color: { value: ['[10, 40)', '[10, 40)', '>= 40'] },
    });
    expect(scale.color).toEqual({
      type: 'ordinal',
      domain: ['< 10', '[10, 40)', '>= 40'],
      range: ['#c15745', '#189058', '#2266bb'],
    });
    expect(legend.color.title).toBe('箱中心');
    expect(interaction.legendFilter).toBe(false);
  });

  it('applies threshold colors after automatic binning without changing the bins', async () => {
    Histogram(options).render({
      data: [0, 1, 3, 17, 17, 23],
      bin: { mode: 'targetCount', count: 4 },
      binColor: { thresholds: [10] },
    });
    const mark = chartOptions.at(-1);
    const [index, binned] = await automaticBins(mark);
    const [coloredIndex, colored] = mark.transform[1].type()(index, binned);
    expect(mark.type).toBe('rect');
    expect(coloredIndex).toEqual(index);
    expect(colored.encode).toMatchObject({
      ...binned.encode,
      color: { value: expect.arrayContaining(['< 10', '>= 10']) },
    });
    expect((await binCounts(mark)).reduce((a, b) => a + b, 0)).toBe(6);
  });

  it.each([
    [0.65, 0.1, [0.65, 0.6500000000000001], '[0.65, 0.6500000000000001)'],
    [-0.0065, 0.001, [-0.0065], '>= -0.0065'],
    [6.5e-10, 1e-10, [6.5e-10], '>= 6.5e-10'],
  ] satisfies [number, number, number[], string][])(
    'classifies a decimal bin center at %s without snapping nearby breakpoints',
    (sample, width, thresholds, expected) => {
      Histogram(options).render({
        data: [sample],
        bin: { mode: 'fixedWidth', width },
        binColor: { thresholds },
      });
      const { data, transform } = chartOptions.at(-1);
      const [{ x, x1 }] = data;
      const [, colored] = transform[0].type()([0], {
        data,
        encode: { x: { value: [x] }, x1: { value: [x1] } },
      });
      expect(colored.encode.color.value).toEqual([expected]);
    },
  );

  it.each([
    [{ bin: { step: 20 }, binNumber: 4 }, 'cannot be used together'],
    [{ bin: { mode: 'targetCount', count: 5 }, binNumber: 4 }, 'cannot be used together'],
    [{ bin: { mode: 'targetCount', count: 4, width: 20 } }, 'bin.width is not allowed'],
    [{ bin: { mode: 'targetCount', count: 4, boundary: 5 } }, 'bin.boundary is not allowed'],
    [{ bin: { mode: 'fixedWidth', width: 20, count: 4 } }, 'bin.count is not allowed'],
    [{ bin: { mode: 'fixedWidth', width: 20, step: 20 } }, 'bin.step is not allowed'],
    [{ bin: { mode: 'auto' } }, 'bin.mode'],
    [{ bin: { width: 20 } }, 'bin.mode'],
    [{ bin: null }, 'bin must be an object'],
    [{ bin: [] }, 'bin must be an object'],
    [{ bin: { mode: 'targetCount' } }, 'bin.count'],
    [{ bin: { mode: 'targetCount', count: 0 } }, 'bin.count'],
    [{ bin: { mode: 'targetCount', count: 2.5 } }, 'bin.count'],
    [{ bin: { mode: 'targetCount', count: Infinity } }, 'bin.count'],
    [{ bin: { mode: 'targetCount', count: 1_001 } }, 'integer between 1 and 1000'],
    [{ bin: { mode: 'targetCount', count: 10_000_000_000 } }, 'integer between 1 and 1000'],
    [{ bin: { mode: 'fixedWidth' } }, 'bin.width'],
    [{ bin: { mode: 'fixedWidth', width: 0 } }, 'bin.width'],
    [{ bin: { mode: 'fixedWidth', width: Infinity } }, 'bin.width'],
    [{ bin: { mode: 'fixedWidth', width: 20, boundary: NaN } }, 'bin.boundary'],
    [{ bin: { mode: 'fixedWidth', width: 1e-20 } }, 'distinct finite edges'],
    [{ binColor: { thresholds: [] } }, 'strictly increasing'],
    [{ binColor: { thresholds: [5, 5] } }, 'strictly increasing'],
    [{ binColor: { thresholds: [10, 5] } }, 'strictly increasing'],
    [{ binColor: { thresholds: [NaN] } }, 'strictly increasing'],
    [{ binColor: { thresholds: [5] }, style: { palette: ['#f00'] } }, 'at least 2 palette colors'],
  ] satisfies [object, string][])(
    'rejects invalid bin or color configuration %j',
    (config, error) => {
      expect(() =>
        Histogram(options).render({ data: [1, 2, 3], ...config } as unknown as HistogramConfig),
      ).toThrow(error);
    },
  );

  it('draws numeric thresholdX at its scale position, not at a bin center', () => {
    Histogram(options).render({
      data: [0, 1, 8, 10],
      annotations: [
        { type: 'thresholdX', threshold: 3.25 },
        { type: 'thresholdX', threshold: 12 },
        { type: 'thresholdX', threshold: NaN },
        { type: 'thresholdX', threshold: '3.25' as unknown as number },
      ],
    });
    const [source, reference, outside, ...invalid] = chartOptions.at(-1).children;
    expect(source.type).toBe('rect');
    expect(source.data.map(source.encode.x)).toEqual([0, 1, 8, 10]);
    source.children([], { x: linearScale([0, 10]) }, { innerWidth: 200 });
    const coordinate = { map: ([x, y]: number[]) => [x * 200, y * 100] };
    const geometry = (mark: any) => mark.type(mark)([0], {}, {}, coordinate);
    expect(geometry(reference)).toEqual([
      [0],
      [
        [
          [65, 100],
          [65, 0],
        ],
      ],
    ]);
    expect(geometry(outside)).toEqual([[], []]);
    expect(invalid).toEqual([]);
  });

  it('draws paths using the sample value and frequency axes', () => {
    Histogram(options).render({
      data: [0, 1, 8, 10],
      annotations: [
        { type: 'path', data: { value: 2.5 } },
        { type: 'path', data: { count: 2 } },
        {
          type: 'path',
          data: [
            { value: 2, count: 1 },
            { value: 6, count: 3 },
          ],
        },
      ],
    });
    const [source, vertical, horizontal, connected] = chartOptions.at(-1).children;
    source.children([], { x: linearScale([0, 10]), y: linearScale([0, 4]) }, { innerWidth: 200 });
    const coordinate = {
      map: ([x, y]: number[]) => [x * 200, y * 100],
      getOptions: () => ({ transformations: [] }),
    };
    const points = (mark: any) => mark.type(mark)([0], {}, {}, coordinate)[1];

    expect(points(vertical)).toEqual([
      [
        [50, 100],
        [50, 0],
      ],
    ]);
    expect(points(horizontal)).toEqual([
      [
        [0, 50],
        [200, 50],
      ],
    ]);
    expect(points(connected)).toEqual([
      [
        [40, 25],
        [120, 75],
      ],
    ]);
  });

  it.each([
    ['Histogram', () => Histogram(options)],
    ['GPTVis', () => new GPTVis(options)],
  ] as const)('preserves the previous %s chart when annotation types are rejected', (_, create) => {
    const destroy = vi.spyOn(MockChart.prototype, 'destroy');
    const chart = create();
    try {
      chart.render({ type: 'histogram', data: [1, 2, 3] });
      const previousOptions = chartOptions.at(-1);

      for (const type of ['unknown', 'mean']) {
        const invalid = JSON.parse(
          `{"type":"histogram","data":[4,5,6],"annotations":[{"type":"${type}"}]}`,
        );
        expect(() => chart.render(invalid)).toThrow(
          `Unsupported histogram annotation type: ${type}.`,
        );
      }

      expect(destroy).not.toHaveBeenCalled();
      expect(chartOptions).toEqual([previousOptions]);

      chart.render({ type: 'histogram', data: [4, 5, 6] });
      expect(destroy).toHaveBeenCalledTimes(1);
      const current = chartOptions.at(-1);
      expect(current.data.map(current.encode.x)).toEqual([4, 5, 6]);
    } finally {
      chart.destroy();
      destroy.mockRestore();
    }
  });

  it('rejects thresholds outside the actual domain even if the scale maps them inside', () => {
    Histogram(options).render({
      data: [1, 1, 1],
      annotations: [
        { type: 'thresholdX', threshold: 1 },
        { type: 'thresholdX', threshold: 2 },
      ],
    });
    const [source, reference, outside] = chartOptions.at(-1).children;
    expect(source.data).toEqual([{ x: 0.95, x1: 1.05, count: 3 }]);
    const x = linearScale([1, 1]);
    expect(x.map(2)).toBe(x.map(1));
    source.children([], { x }, { innerWidth: 200 });
    const coordinate = { map: ([x, y]: number[]) => [x * 200, y * 100] };
    expect(reference.type(reference)([0], {}, {}, coordinate)).toEqual([
      [0],
      [
        [
          [100, 100],
          [100, 0],
        ],
      ],
    ]);
    expect(outside.type(outside)([0], {}, {}, coordinate)).toEqual([[], []]);
  });
});

describe('zero count label layout', () => {
  const plot = { left: 40, top: 48, right: 300, bottom: 240 };
  const cap = { left: 36, top: 146, right: 44, bottom: 154 };
  const highBin = { left: 64, top: 48, right: 95, bottom: 240 };

  beforeEach(() => {
    chartOptions.length = 0;
    Histogram(options).render({ data: [0, 1, 2], separateZero: true });
  });

  function placeLabel(marker: typeof cap, bins: (typeof highBin)[]) {
    const {
      children: [, , point],
      insetTop,
    } = chartOptions.at(-1);
    const shape = ({ left, top, right, bottom }: typeof cap) => ({
      getBounds: () => ({ min: [left, top], max: [right, bottom] }),
    });
    const capElement = {
      ...shape(marker),
      parentNode: {
        parentNode: {
          querySelectorAll: () => bins.map((bin) => ({ ...shape(bin), markType: 'rect' })),
        },
      },
    };
    const label = {
      style: { x: 0, y: 0 },
      attr: vi.fn((key: unknown) => (key === 'dependentElement' ? capElement : undefined)),
      getElementById: () => shape({ left: 0, top: 0, right: 48, bottom: 14 }),
    };
    const y = plot.top - insetTop;
    point.labels[0].transform[0].type()([label], {
      layout: {
        x: plot.left,
        y,
        insetTop,
        innerWidth: plot.right - plot.left,
        innerHeight: plot.bottom - y,
      },
    });
    return label.attr.mock.lastCall?.[0];
  }

  it('keeps the label next to the cap when adjacent space is clear', () => {
    expect(placeLabel(cap, [])).toEqual({ x: 47, y: 143 });
    const shortBin = { ...highBin, top: 170 };
    expect(placeLabel(cap, [shortBin])).toEqual({ x: 47, y: 143 });
  });

  it('uses the opposite side when the preferred side hits a tall bin', () => {
    const interiorCap = { ...cap, left: 106, right: 114 };
    const bin = { ...highBin, left: 135, right: 155 };
    expect(placeLabel(interiorCap, [bin])).toEqual({ x: 55, y: 143 });
    const rightEdge = { ...cap, left: 296, right: 304 };
    expect(placeLabel(rightEdge, [])).toEqual({ x: 245, y: 143 });
  });

  it('uses the reserved space above the plot if the bars and axis leave no nearby room', () => {
    expect(placeLabel(cap, [highBin])).toEqual({ x: 43, y: 29 });
    const topCap = { ...cap, top: 44, bottom: 52 };
    expect(placeLabel(topCap, [])).toEqual({ x: 43, y: 29 });
  });
});
