import type * as Component from '@antv/component';
import { measureTextWidth } from '@antv/component';
import type { Chart } from '@antv/g2';
import { describe, expect, it, vi } from 'vitest';
import { getAxis } from '../../../src/util/component/axis';
import { getMini } from '../../../src/util/mini';
import { Area } from '../../../src/vis/area';
import { Column } from '../../../src/vis/column';
import { Histogram } from '../../../src/vis/histogram';
import { Line } from '../../../src/vis/line';
import { Scatter } from '../../../src/vis/scatter';
import { chartOptions, MockChart } from '../../helpers/renderers';

vi.mock('@antv/component', async (original) => ({
  ...(await original<typeof Component>()),
  measureTextWidth: vi.fn(
    (text: string, font: { fontSize: number }) => Array.from(text).length * font.fontSize * 0.6,
  ),
}));
vi.mock('@antv/g2', async () => ({ Chart: (await import('../../helpers/renderers')).MockChart }));
const options = { container: {} as HTMLElement, width: 320, height: 300 };

it('keeps independent precision on each radar axis and dual-axis series', () => {
  const { axis } = getAxis({ positions: 2, align: false });
  const { seriesAxis } = getAxis({ chart: { type: 'dual-axes' } });
  const left = seriesAxis({ type: 'column' }, 'red');
  const right = seriesAxis({ type: 'line' }, 'blue');
  const ticks = [1_000_000, 1_001_000];
  expect(ticks.map(axis.position.labelFormatter)).toEqual(['1M', '1.001M']);
  expect(axis.position1.labelFormatter(ticks[1])).toBe('1M');
  expect(ticks.map(left.labelFormatter)).toEqual(['1M', '1.001M']);
  expect(right.labelFormatter(ticks[1])).toBe('1M');
});

describe('radar axes with negative values', () => {
  const mixed = [-20, 30] as const;
  const positive = [0, 30] as const;

  it.each([
    ['between the center and the outer end', [mixed, mixed, mixed], true],
    ['at the center', [positive, positive, positive], false],
    ['at the outer end', Array(3).fill([-30, 0]), false],
    ['everywhere', Array(3).fill([0, 0]), false],
  ])('marks a shared zero %s', (_, extents, marked) => {
    const { axis } = getAxis({ positions: 3, align: true, extents });

    expect(axis.position.important).toBeUndefined();
    expect(axis.position2.important).toBeUndefined();
    expect(axis.position1.important?.grid ?? false).toBe(marked);
    if (marked) {
      // Only the exact zero counts, also when a format rounds its neighbors to zero.
      expect([-0.4, -0.2, 0, 0.2, 0.4].filter(axis.position1.tickFilter)).toEqual([-0.4, 0]);
    }
  });

  it('labels zero and the range of each independent axis without a shared ring', () => {
    const { axis } = getAxis({
      positions: 4,
      align: false,
      extents: [mixed, mixed, [-10, 0], positive],
    });
    const { position, position1, position2, position3 } = axis;

    expect(Object.values(axis).some((item) => item.important)).toBe(false);
    expect([-20, -10, 0, 10, 20, 30].filter(position.labelFilter)).toEqual([0, 30]);
    expect([-15, -10, -5, 0, 5, 10, 15].filter(position1.tickFilter)).toEqual([-10, 0, 15]);
    expect([-10, -5, 0].filter(position2.tickFilter)).toEqual([0]);
    expect([0, 10, 20, 30].filter(position3.tickFilter)).toEqual([10, 20, 30]);
  });
});

describe('Cartesian axis label policy', () => {
  it('shares localized tick precision with crosshairs without formatting category keys', () => {
    const { axis, crosshair } = getAxis({
      chart: { type: 'line' },
      xValues: ['00123'],
      axisXFormat: ',d',
      locale: 'zh-CN',
    });
    expect(crosshair.formatX).toBeUndefined();
    const ticks = [100_000_000, 100_100_000, 100_200_000];
    expect(ticks.map(axis.y.labelFormatter)).toEqual(['1亿', '1.001亿', '1.002亿']);
    expect(crosshair.formatY(ticks[1])).toBe('1.001亿');
  });

  it('puts the grid on the numeric axis for categorical scatter only', () => {
    const { axis } = getAxis({ chart: { type: 'scatter', categories: ['001', '002'] } });
    expect(axis.x.grid).toBe(true);
    expect(axis.y).toMatchObject({ grid: false, labelWordWrap: true });
    expect(getAxis({ chart: { type: 'scatter' } }).axis.y.labelWordWrap).toBeUndefined();
  });

  it('includes zero and only adds a reference mark for signed bullet domains', () => {
    const options = (values: number[]) =>
      getAxis({ chart: { type: 'bullet', transposed: true, values } });
    expect(options([0]).valueScale).toMatchObject({ domainMin: 0, domainMax: 1 });
    expect(options([-8]).valueScale).toMatchObject({ domainMin: -8, domainMax: 0 });
    expect(options([8]).referenceMarks).toHaveLength(0);
    expect(options([-8, 4]).referenceMarks).toHaveLength(1);
  });

  it.each([true, false])(
    'keeps both mini bullet labels and a signed scale (transposed: %s)',
    (transposed) => {
      const chart = { type: 'bullet', transposed, values: [-8, 4] } as const;
      const result = getAxis({ chart, mini: getMini(true) });
      expect(result.valueScale).toMatchObject({
        domainMin: -8,
        domainMax: 4,
        nice: false,
        tickCount: 3,
      });
      expect(result.referenceMarks).toHaveLength(1);
      for (const axis of [result.axis.x, result.axis.y])
        expect(axis).toMatchObject({
          label: true,
          title: false,
          grid: false,
          line: false,
          tick: false,
        });
      expect(result.layout()).toMatchObject({ paddingLeft: 'auto', paddingBottom: 'auto' });
    },
  );

  it('measures mini axis titles and skips labels for empty series', () => {
    const options = {
      chart: { type: 'line' },
      data: [{ time: 'Mon', value: 1 }],
      mini: getMini(true),
      axisYTitle: 'Sales',
    } as const;
    const axisY = { titleFontSize: 18, titleSpacing: 10 };
    const result = getAxis(options, { axisY });
    expect(result.axis).toMatchObject({
      x: { label: true },
      y: { title: 'Sales', label: true, ...axisY },
    });
    expect(result.layout()).toMatchObject({
      marginLeft: 6,
      paddingLeft: 'auto',
      paddingBottom: 'auto',
    });
    expect(getAxis({ ...options, data: [] }).axis).toBe(false);
  });

  it.each([
    [0, 15],
    [-15, 0],
    [0, 0],
  ])('does not duplicate an edge baseline for %s to %s', (min, max) => {
    const data = [
      { category: 'North', value: min },
      { category: 'South', value: max },
    ];
    const { axis, referenceMarks } = getAxis({ chart: { type: 'bar', data } });
    expect(referenceMarks).toEqual([]);
    expect(axis.y.gridFilter).toBeUndefined();
  });

  it('pads signed stacked totals without replacing the native scale rounding', () => {
    const data = [
      { category: 'North', value: 750_000 },
      { category: 'North', value: 650_000 },
      { category: 'North', value: -20_000 },
      { category: 'South', value: 600_000 },
    ];
    const { axis, valueScale } = getAxis({ chart: { type: 'column', data, stacked: true } });
    const { domainMin, domainMax, nice } = valueScale!;
    expect(domainMax).toBeGreaterThan(1_400_000);
    expect(domainMin).toBeLessThan(-20_000);
    expect(nice).toBe(true);
    expect(axis.y.tickMethod).toBeUndefined();
    expect(axis.y.labelFormatter(1500)).toBe('1.5K');
  });

  it('selects horizontal, 45° and 90° category layouts as the same container narrows', () => {
    const container = { clientWidth: 800, clientHeight: 300 } as HTMLElement;
    const xValues = [
      'North America Region',
      'Southeast Asia Region',
      'European Central Region',
      'International Region',
    ];
    const { x } = getAxis({ container, xValues }).axis;
    expect(x.labelTransform()).toBe('rotate(0)');
    Object.assign(container, { clientWidth: 360 });
    expect(x.labelTransform()).toBe('rotate(45)');
    expect(x.labelWordWrapWidth()).toBeLessThan(150);
    Object.assign(container, { clientWidth: 240 });
    expect(x.labelTransform()).toBe('rotate(90)');
    Object.assign(container, { clientWidth: 800 });
    expect(x.labelTransform()).toBe('rotate(0)');
  });

  it('keeps dense short labels and dates horizontal using the existing component API', () => {
    for (const xValues of [
      Array.from({ length: 30 }, (_, i) => `项目${i}`),
      ['2026-11-01', '2026-11-02'],
    ]) {
      const { x, y } = getAxis({ xValues, chartWidth: 240 }).axis;
      expect(x.labelTransform()).toBe('rotate(0)');
      expect(x.tickDisplayWithLabel).toBeUndefined();
      expect(y.tickDisplayWithLabel).toBeUndefined();
      expect(x.transform).toEqual([{ type: 'hide' }]);
    }
  });

  it('defaults to numeric inference while preserving explicit category axes', () => {
    const xValues = [1000000, 2000000, 3000000];
    expect(getAxis({ xValues }).axis.x.labelWordWrap).toBeUndefined();
    expect(getAxis({ chart: { type: 'dual-axes' }, xValues }).axis.x.labelWordWrap).toBe(true);
    expect(getAxis({ xValues: ['1000000', '2000000'] }).axis.x.labelWordWrap).toBe(true);
  });

  it('measures category widths once for angle selection across resizing', () => {
    const measure = vi.mocked(measureTextWidth);
    measure.mockClear();
    const container = { clientWidth: 680, clientHeight: 300 } as HTMLElement;
    const ticks = Array.from({ length: 7 }, (_, i) => ({
      value: (i + 0.5) / 7,
      label: `2026-11-0${i + 1}`,
    }));
    const policy = getAxis({
      container,
      xValues: [...ticks, ...ticks].map(({ label }) => label),
      chart: { type: 'line' },
    });
    expect(measure).not.toHaveBeenCalled();
    for (const [width, angle] of [
      [680, 0],
      [500, 45],
      [240, 0],
      [680, 0],
    ]) {
      Object.assign(container, { clientWidth: width });
      for (let i = 0; i < ticks.length; i++) {
        expect(policy.axis.x.labelTransform()).toBe(`rotate(${angle})`);
        policy.axis.x.labelWordWrapWidth();
      }
      policy.layout();
    }
    expect(measure).toHaveBeenCalledTimes(ticks.length);
  });

  it('centers time labels when they fit and protects only overflowing edge labels', () => {
    const container = { clientWidth: 680, clientHeight: 300 } as HTMLElement;
    const ticks = Array.from({ length: 7 }, (_, i) => ({
      value: (i + 0.5) / 7,
      label: `2026-11-0${i + 1}`,
    }));
    const { x } = getAxis({ container, chart: { type: 'line' } }).axis;
    expect(x.labelTextAlign(ticks[0], 0, ticks)).toBe('center');
    expect(x.labelTextAlign(ticks[6], 6, ticks)).toBe('center');
    Object.assign(container, { clientWidth: 240 });
    expect(x.labelTextAlign(ticks[0], 0, ticks)).toBe('left');
    expect(x.labelTextAlign(ticks[6], 6, ticks)).toBe('right');
    expect(x.labelTextAlign(ticks[3], 3, ticks)).toBe('center');
  });

  it('rotates complete time labels at 45° only when width and height allow it', () => {
    const container = { clientWidth: 680, clientHeight: 300 } as HTMLElement;
    const xValues = Array.from({ length: 7 }, (_, i) => `2026-11-0${i + 1}`);
    const { x } = getAxis({ container, xValues, chart: { type: 'line' } }).axis;
    expect(x.labelTransform()).toBe('rotate(0)');
    Object.assign(container, { clientWidth: 500 });
    expect(x.labelTransform()).toContain('rotate(45)');
    expect(x.labelTransform()).not.toContain('translate');
    expect(x.labelWordWrapWidth()).toBeGreaterThanOrEqual(72);
    expect(x.labelTextAlign({}, 0)).toBe('start');
    Object.assign(container, { clientHeight: 150 });
    expect(x.labelTransform()).toBe('rotate(0)');
    Object.assign(container, { clientWidth: 240, clientHeight: 300 });
    expect(x.labelTransform()).toBe('rotate(0)');
    Object.assign(container, { clientWidth: 680 });
    expect(x.labelTransform()).toBe('rotate(0)');
  });

  it('keeps dense short line/area categories horizontal', () => {
    const { x } = getAxis({
      chartWidth: 680,
      xValues: Array.from({ length: 24 }, (_, i) => `D${i}`),
      chart: { type: 'line' },
    }).axis;
    expect(x.labelTransform()).toBe('rotate(0)');
  });

  it('reserves a bounded right margin, switches to 90° beyond it and restores on resize', () => {
    const container = { clientWidth: 500, clientHeight: 400 } as HTMLElement;
    const policy = getAxis({
      container,
      xValues: Array.from({ length: 4 }, (_, i) => `abcdefghijklmnop${i}`),
      chart: { type: 'line' },
    });
    const config = { axis: policy.axis, ...policy.layout() };
    const chart = new MockChart().options(config);
    policy.bind(chart as unknown as Chart);
    expect(config.axis.x.labelTransform()).toBe('rotate(45)');
    expect(config.marginRight).toBeGreaterThan(16);
    expect(config.marginRight).toBeLessThanOrEqual(64);
    Object.assign(container, { clientWidth: 320 });
    chart.emit('beforechangesize');
    expect(config.axis.x.labelTransform()).toBe('rotate(90)');
    expect(config.marginRight).toBeUndefined();
    Object.assign(container, { clientWidth: 500 });
    chart.emit('beforechangesize');
    expect(config.axis.x.labelTransform()).toBe('rotate(45)');
    expect(config.marginRight).toBeGreaterThan(16);
    Object.assign(container, { clientWidth: 800 });
    chart.emit('beforechangesize');
    expect(config.axis.x.labelTransform()).toBe('rotate(0)');
    expect(config.marginRight).toBeUndefined();
  });

  it('reserves the full diagonal overhang when area ticks reach the plot edges', () => {
    const options = {
      chartWidth: 500,
      chartHeight: 300,
      xValues: Array.from({ length: 7 }, (_, i) => `2026-11-0${i + 1}`),
    };
    const line = getAxis({ ...options, chart: { type: 'line' } });
    const area = getAxis({ ...options, chart: { type: 'area' } });
    expect(line.axis.x.labelTransform()).toBe('rotate(45)');
    expect(area.axis.x.labelTransform()).toBe('rotate(45)');
    expect(area.layout().marginRight).toBeGreaterThan(line.layout().marginRight!);
    expect(area.layout().marginRight).toBeLessThanOrEqual(64);
  });

  it('uses unique categories, theme typography and field types rather than numeric-looking text', () => {
    const options = {
      chartWidth: 360,
      chartHeight: 300,
      xValues: ['123456789012345', '234567890123456', '345678901234567', '456789012345678'],
    };
    const normal = getAxis(options).axis;
    expect(normal.x.labelTransform()).toContain('rotate(45)');
    const repeated = getAxis({
      ...options,
      xValues: [...options.xValues, ...options.xValues],
    }).axis;
    expect(repeated.x.labelTransform()).toBe(normal.x.labelTransform());
    const large = getAxis(options, { axisX: { labelFontSize: 24 } }).axis;
    expect(large.x.labelTransform()).toBe('rotate(90)');
    expect(getAxis({ xValues: [1, 2, 3] }).axis.x.labelWordWrap).toBeUndefined();
    expect(getAxis({ xValues: ['2026-11-01', '2026-11-02'] }).axis.x.labelWordWrap).toBe(true);
  });
  it('keeps a numeric x axis horizontal without changing data or animation', () => {
    Scatter(options).render({
      data: [{ x: 1000000, y: 0.125 }],
    });
    const config = chartOptions.at(-1);
    expect(config.animate.enter.type).toBe('fadeIn');
    expect(config.axis.x.animate).toBeUndefined();
    expect(config.axis.y.animate).toBeUndefined();
    expect(config.axis.x.labelAutoRotate).toBe(false);
    expect(config.axis.x.transform).toEqual([{ type: 'hide' }]);
    // G2's measurement pass supplies no tick array; rendering supplies all ticks.
    expect(config.axis.x.labelTextAlign('1000000', 0)).toBe('center');
    expect(config.axis.x.labelTextAlign({}, 0, [{}, {}])).toBe('left');
    expect(config.axis.x.labelTextAlign({}, 1, [{}, {}])).toBe('right');
    expect(config.axis.y.labelFormatter(0.125)).toBe('0.125');
    expect(config.axis.x.labelFormatter(1000000)).toBe('1M');
    expect(config.scale.x).toEqual({ nice: true });
    expect(config.data[0]).toEqual({ x: 1000000, y: 0.125 });
  });

  for (const [name, createChart] of [
    ['line', Line],
    ['area', Area],
  ] as const) {
    it(`${name}: allows complete diagonal dates without rotating numeric ticks`, () => {
      const chart = createChart({ ...options, width: 500 });
      chart.render({
        data: Array.from({ length: 7 }, (_, i) => ({ time: `2026-11-0${i + 1}`, value: i + 1 })),
      });
      expect(chartOptions.at(-1).axis.x.labelTransform()).toContain('rotate(45)');
      chart.render({ data: [1, 2, 3].map((time) => ({ time, value: 1 })) });
      expect(chartOptions.at(-1).axis.x.labelTransform).toBeUndefined();
      expect(chartOptions.at(-1).axis.x.labelSpacing).toBeUndefined();
    });

    it(`${name}: distinguishes numeric times from long string categories on rerender`, () => {
      const chart = createChart(options);
      chart.render({ data: [1000000, 2000000, 3000000].map((time) => ({ time, value: 1 })) });
      expect(chartOptions.at(-1).axis.x.labelAutoRotate).toBe(false);
      expect(chartOptions.at(-1).axis.x.labelTransform).toBeUndefined();
      expect(chartOptions.at(-1).marginRight).toBeUndefined();
      chart.render({
        data: ['Northwest Territories', 'North America Region', 'Southeast Asia Region'].map(
          (time) => ({ time, value: 1 }),
        ),
      });
      expect(chartOptions.at(-1).axis.x.labelAutoRotate).toBe(false);
      expect(chartOptions.at(-1).axis.x.labelWordWrap).toBe(true);
      expect(chartOptions.at(-1).axis.x.labelWordWrapWidth()).toBeGreaterThan(0);
      expect(chartOptions.at(-1).axis.x.labelTransform()).toBe('rotate(90)');
      expect(chartOptions.at(-1).axis.x.labelTextAlign({}, 1, [{}, {}, {}])).toBe('start');
      expect(chartOptions.at(-1).marginRight).toBeUndefined();
    });
  }

  it('does not infer a numeric scale from numeric-looking category labels', () => {
    Column(options).render({
      data: [202401010001, 202401010002, 202401010003].map((category) => ({
        category: String(category),
        value: 1,
      })),
    });
    expect(chartOptions.at(-1).axis.x.labelAutoRotate).toBe(false);
    expect(chartOptions.at(-1).axis.x.labelWordWrap).toBe(true);
  });

  it('uses the numeric policy for histogram bins and transposed bar value axes', () => {
    Histogram(options).render({ data: [1000000, 2000000, 3000000] });
    expect(chartOptions.at(-1).axis.x.labelAutoRotate).toBe(false);
    expect(getAxis({}).axis.y.labelAutoRotate).toBe(false);
  });

  it('does not truncate continuous numeric ticks or inherit category rotation', () => {
    const { x } = getAxis({ chart: { type: 'histogram' } }).axis;
    expect(x.labelWordWrap).toBeUndefined();
    expect(x.labelFormatter(12345)).toBe('12.35K');
    expect(x.transform).toEqual([{ type: 'hide' }]);
  });

  it('bounds category text using live container dimensions after resize', () => {
    const container = { clientWidth: 320, clientHeight: 300 } as HTMLElement;
    const horizontal = getAxis({ container }).axis;
    const bar = getAxis({ container, chart: { type: 'bar', data: [] } }).axis;
    expect(horizontal.x.labelWordWrapWidth()).toBe(150);
    expect(bar.x.labelWordWrapWidth()).toBe(96);
    expect(bar.x.labelAutoRotate).toBe(false);
    Object.assign(container, { clientWidth: 680, clientHeight: 200 });
    expect(horizontal.x.labelWordWrapWidth()).toBe(100);
    expect(bar.x.labelWordWrapWidth()).toBe(120);
    expect(bar.y.labelAutoRotate).toBe(false);
    expect(bar.y.labelWordWrap).toBeUndefined();
  });
});
