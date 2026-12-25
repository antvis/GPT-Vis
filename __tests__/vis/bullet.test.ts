import type { SingleMark } from '@antv/g2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BulletConfig, GPTVisConfig } from '../../src';
import { THEME_PRESETS } from '../../src/theme/presets';
import { Bullet } from '../../src/vis/bullet';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async (importOriginal) => {
  const { mockAnnotationRenderer } = await import('../helpers/renderers');
  return mockAnnotationRenderer(await importOriginal());
});

const options = { container: {} as HTMLElement, width: 600, height: 400 };
const config = {
  type: 'bullet',
  data: [
    {
      category: 'Center',
      measures: [27, 19],
      targets: [55],
      ranges: [-10, 16, 40],
      sample: '1,200',
    },
    { category: 'West', measures: [30] },
  ],
  annotations: [{ type: 'sideColumns', columns: [{ field: 'sample', title: 'Sample' }] }],
} satisfies BulletConfig & GPTVisConfig;

beforeEach(() => {
  chartOptions.length = 0;
});

describe('bullet rendering', () => {
  it.each(THEME_PRESETS)(
    'keeps target ticks perpendicular to the bars in $id',
    ({ id, tokens }) => {
      const chart = Bullet({ ...options, theme: id });
      const data = [{ category: 'A', measures: [5], targets: [8] }];
      for (const orientation of ['horizontal', 'vertical'] as const) {
        chart.render({ data, orientation, compact: orientation === 'horizontal', legend: true });
        const { children, theme } = chartOptions.at(-1);
        const [separator, target, hover] = children.slice(-3);
        const shape = orientation === 'horizontal' ? 'line' : 'hyphen';
        expect(target.style.shape).toBe(shape);
        expect(target.encode.size).toBe(orientation === 'horizontal' ? 6.5 : 11);
        expect(separator.style.shape).toBe(shape);
        expect(separator.encode.size).toBe(target.encode.size);
        expect(target.legend.color.itemMarker).toBe(shape);
        const color = target.scale.color.range[0];
        expect(color).toBe(tokens?.colorText);
        expect(color).not.toBe(theme.view.viewFill);
        expect(hover.tooltip.items[1](hover.data[0]).color).toBe(color);
      }
    },
  );

  it.each([true, false])('ignores point and label overrides for ticks (compact: %s)', (compact) => {
    Bullet(options).render({
      data: [{ category: 'A', measures: [5], targets: [8] }],
      compact,
      theme: { id: 'custom', label: 'Custom', tokens: { colorText: '#183452' } },
      style: {
        label: { fill: '#ffffff' },
        mark: {
          point: { shape: 'diamond', stroke: '#ff0000', size: 30, lineWidth: 0, opacity: 0 },
        },
      },
    });
    const { children, theme } = chartOptions.at(-1);
    const [separator, target] = children.slice(-3);
    expect(target.scale.color.range).toEqual(['#183452']);
    expect(target.encode.size).toBe(compact ? 6.5 : 11);
    expect(target.style).toMatchObject({ shape: 'line', lineWidth: 2 });
    expect(target.style).not.toHaveProperty('opacity');
    expect(separator.style).toMatchObject({ stroke: theme.view.viewFill, lineWidth: 4 });
  });

  it('keeps the first target in the theme ink color without a data point outline', () => {
    Bullet(options).render({ ...config, theme: 'midnight' });
    const { children, theme } = chartOptions.at(-1);
    const ticks = children.find(
      ({ encode }: { encode?: { color?: string } }) => encode?.color === 'reference',
    );
    expect(ticks.scale.color.range[0]).toBe(theme.label.fill);
    expect(ticks.style).not.toHaveProperty('stroke');
  });

  it('clears the title on rerender even when a subtitle remains', () => {
    const chart = Bullet(options);
    const data = [{ category: 'West', measures: [30] }];
    chart.render({ data, title: 'Sales', subtitle: 'Q1' });
    expect(chartOptions.at(-1).title).toEqual({ title: 'Sales', subtitle: 'Q1' });
    chart.render({ data, subtitle: 'Q2' });
    expect(chartOptions.at(-1).title).toBe('');
  });

  it('uses the same ordered colors for target ticks, legend and tooltip across missing slots', () => {
    Bullet(options).render({
      data: [
        { category: 'A', targets: [NaN, 8, 4] },
        { category: 'B', targets: [2, 3, 6] },
      ],
    });
    const { children } = chartOptions.at(-1);
    const ticks = children.at(-2);
    const hover = children.at(-1);
    const { domain, range } = ticks.scale.color;
    expect(domain).toEqual(['Target', 'Target 2', 'Target 3']);
    expect(new Set(range).size).toBe(3);
    expect(ticks.legend.color.itemMarker).toBe(ticks.style.shape);
    expect(hover.tooltip.items[0](hover.data[0])).toEqual({
      name: 'Target 2',
      value: '8',
      color: range[1],
    });
    expect(hover.tooltip.items[2](hover.data[1])).toEqual({
      name: 'Target 3',
      value: '6',
      color: range[2],
    });
  });

  it('uses a common metric scale, contiguous ranges, and neutral tracks for rows without ranges', () => {
    Bullet(options).render(config);
    const spec = chartOptions.at(-1);
    const [track, bands, zero, actual, separator, target] = spec.children;
    expect(separator.data).toEqual(target.data);
    expect(separator.legend).toBe(false);
    expect(separator.style.stroke).toBe(spec.theme.view.viewFill);
    expect(separator.style.lineWidth).toBe(target.style.lineWidth + 2);
    expect(spec.coordinate.transform).toEqual([{ type: 'transpose' }]);
    expect(actual.scale.y).toMatchObject({ type: 'linear', domainMin: -10, domainMax: 55 });
    expect(actual.scale.x.domain).toEqual(['Center', 'West']);
    expect(track.data.map(({ category }: { category: string }) => category)).toEqual(['West']);
    expect(track.scale.y).toMatchObject({ independent: true });
    expect(bands.encode).toEqual({ x: 'category', y: 'to', y1: 'from' });
    expect(bands.data).toMatchObject([
      { from: -10, to: 16 },
      { from: 16, to: 40 },
    ]);
    expect(zero.type).toBe('lineY');
    expect(actual.data.map(({ value }: { value: number }) => value)).toEqual([19, 27, 30]);
    expect(target).toMatchObject({ data: [{ value: 55 }], style: { shape: 'line' } });
  });
});

describe('bullet layout', () => {
  it.each([true, false])('respects explicit category axis styles (compact: %s)', (compact) => {
    Bullet(options).render({
      data: config.data,
      compact,
      axisXLabel: true,
      style: { axis: { tick: true, labelSpacing: 0 } },
    });
    expect(chartOptions.at(-1).axis.x).toMatchObject({
      label: true,
      tick: true,
      line: false,
      labelSpacing: 0,
    });
  });

  it('keeps a signed scale, themed target separators and custom series names in compact rows', () => {
    Bullet({ ...options, width: 302, height: 76, theme: 'dark' }).render({
      data: [{ category: 'A', measures: [-1], targets: [3], total: '-1 kg' }],
      compact: true,
      axisXLabel: true,
      measureName: 'Now',
      targetName: 'Previous',
    });
    const spec = chartOptions.at(-1);
    const [track, , , actual, separator, target, hover] = spec.children;
    expect(spec.axis).toMatchObject({ x: { tick: false, line: false }, y: false });
    expect(spec.scale.y).toMatchObject({ domainMin: -1, domainMax: 3, nice: false });
    expect(track.style.maxWidth).toBe(9);
    expect(actual.labels).toEqual([]);
    expect(actual.legend.color).toBe(false);
    expect(target.legend).toBe(false);
    expect(separator.style.stroke).toBe(spec.theme.view.viewFill);
    expect(hover.tooltip.items[0](hover.data[0]).name).toBe('Now');
    expect(hover.tooltip.items).toHaveLength(2);
    expect(target.scale.color.domain).toEqual(['Previous']);
  });

  it('applies compact defaults while allowing explicit legends and labels', () => {
    Bullet(options).render({
      data: config.data,
      title: 'Sales',
      compact: true,
      legend: true,
      label: true,
    });
    const spec = chartOptions.at(-1);
    expect(spec).toMatchObject({
      axis: false,
      title: { title: 'Sales' },
      margin: 0,
      animate: false,
      paddingTop: 'auto',
    });
    const actual = spec.children.at(-4);
    expect(actual.labels).toHaveLength(1);
    expect(actual.legend.color).toMatchObject({ title: false });
    expect(spec.children.at(-2).legend.color).toMatchObject({ title: false });
  });

  it.each([true, false])(
    'separates category titles from formatted value labels (compact: %s)',
    (compact) => {
      Bullet(options).render({
        data: config.data,
        compact,
        axisXTitle: 'Region',
        axisXLabel: false,
        axisYLabel: true,
        axisYFormat: '.0%',
      });
      const { axis } = chartOptions.at(-1);
      expect(axis.x).toMatchObject({ title: 'Region', label: false });
      expect(axis.y.label).toBe(true);
      expect(axis.y.labelFormatter(0.8)).toBe('80%');
    },
  );

  it.each(['horizontal', 'vertical'] as const)(
    'fits nested measures to the %s layout',
    (orientation) => {
      Bullet(options).render({ orientation, data: [{ category: 'A', measures: [5, 4] }] });
      const spec = chartOptions.at(-1);
      const transpose = orientation === 'horizontal';
      expect(Boolean(spec.coordinate)).toBe(transpose);
      const actual = spec.children.find(
        ({ type }: { type: unknown }) => typeof type === 'function',
      );
      const draw = actual.type({}) as SingleMark;
      const scale = {
        x: { invert: () => 'A', getBandWidth: () => 0.05 },
      } as unknown as Parameters<SingleMark>[1];
      const coordinate = {
        getSize: () => [400, 200],
        map: ([x, y]: number[]) => (transpose ? [400 * y, 200 * x] : [400 * x, 200 * y]),
      } as unknown as Parameters<SingleMark>[3];
      const [, shapes] = draw([0, 1], scale, { x: [0, 0], y: [0.5, 0.6], y1: [1, 1] }, coordinate);
      const widths = shapes.map((points) => {
        const values = points.map((point) => point[transpose ? 1 : 0]);
        return Math.max(...values) - Math.min(...values);
      });
      expect(widths[0]).toBeCloseTo((transpose ? 10 : 20) * 0.88);
      expect(widths[1]).toBeGreaterThan(0);
      expect(widths[1]).toBeLessThan(widths[0]);
    },
  );
});

describe('bullet interaction', () => {
  it.each([true, false])('keeps annotated tooltips disabled (compact: %s)', (compact) => {
    Bullet(options).render({ ...config, compact, tooltip: false });
    const { children, interaction } = chartOptions.at(-1);
    expect(interaction.tooltip).toBe(false);
    expect(children.find(({ key }: { key: string }) => key === 'bullet-hover').tooltip).toBe(false);
  });

  it('formats measures and targets independently of the axis and labels', () => {
    const bullet = Bullet({ ...options, locale: 'zh-CN' });
    const data = [{ category: '001', measures: [12_345], targets: [15_000], ranges: [20_000] }];
    bullet.render({ data });
    const { axis, children } = chartOptions.at(-1);
    const [, , actual] = children;
    const hover = children.at(-1);
    expect(axis.y.labelFormatter(12_345)).toBe('1.23万');
    expect(actual.labels[0].text(actual.data[0])).toBe('1.23万');
    expect(hover.tooltip.items[0](hover.data[0]).value).toBe('12,345');

    bullet.render({ data, axisYFormat: 'd', tooltip: { format: '.1f' } });
    const spec = chartOptions.at(-1);
    const detail = spec.children.at(-1);
    expect(spec.axis.y.labelFormatter(12_345)).toBe('12345');
    expect(
      detail.tooltip.items.map(
        (item: (row: object) => { value: string }) => item(detail.data[0]).value,
      ),
    ).toEqual(['12345.0', '15000.0']);
  });

  it.each([true, false])('only lists ranges for rows without metrics (compact: %s)', (compact) => {
    Bullet(options).render({
      compact,
      tooltip: { format: '.1f' },
      data: [
        { category: 'A', measures: [0], ranges: [10, 20] },
        { category: 'B', targets: [5], ranges: [10, 20] },
        { category: 'C', ranges: [-5, 10, 20] },
      ],
    });
    const { children, interaction } = chartOptions.at(-1);
    const hover = children.at(-1);
    const items = (index: number) =>
      hover.tooltip.items
        .map((get: (row: object) => unknown) => get(hover.data[index]))
        .filter(interaction.tooltip.filter);
    expect(items(0)).toMatchObject([{ name: 'Actual', value: '0.0' }]);
    expect(items(1)).toMatchObject([{ name: 'Target', value: '5.0' }]);
    expect(items(2)).toMatchObject([
      { name: 'Range 1', value: '\u22125.0 - 10.0' },
      { name: 'Range 2', value: '10.0 - 20.0' },
    ]);
  });

  it('projects vertical ticks and keeps side column details alongside metrics', () => {
    Bullet({ ...options, width: 320 }).render({ ...config, orientation: 'vertical' });
    const spec = chartOptions.at(-1);
    const hover = spec.children.find(({ tooltip }: { tooltip: unknown }) => tooltip);
    const renderItems = (i: number) =>
      hover.tooltip.items
        .map((get: (row: object) => unknown) => get(hover.data[i]))
        .filter(spec.interaction.tooltip.filter);
    expect(spec.coordinate).toBeUndefined();
    expect(spec.children.find(({ type }: { type: string }) => type === 'point').style.shape).toBe(
      'hyphen',
    );
    expect(hover.style.pointerEvents).toBe('all');
    expect(renderItems(0)).toMatchObject([
      { name: 'Actual', value: '27' },
      { name: 'Actual 2', value: '19' },
      { name: 'Target', value: '55' },
      { name: 'Sample', value: '1,200' },
    ]);
    expect(renderItems(1)).toMatchObject([
      { name: 'Actual', value: '30' },
      { name: 'Sample', value: '-' },
    ]);
  });
});

describe('bullet data', () => {
  it('keeps series slots independent from drawing order and excludes ambiguous categories from scales', () => {
    const input = { category: 'A', measures: [5, NaN, 2], targets: [NaN, 9], ranges: [3, 7] };
    Bullet(options).render({
      data: [input, { category: 'B', measures: [100] }, { category: 'B', targets: [200] }],
    });
    const { scale, children } = chartOptions.at(-1);
    const [, bands, actual, , target, hover] = children;
    expect(hover.data).toMatchObject([{ source: input }]);
    expect(actual.data).toMatchObject([
      { order: 2, value: 2 },
      { order: 0, value: 5 },
    ]);
    expect(actual.scale.color.domain).toEqual(['Actual', 'Actual 3']);
    expect(target.scale.color.domain).toEqual(['Target 2']);
    expect(target.data).toMatchObject([{ order: 1, value: 9 }]);
    expect(bands.data).toMatchObject([
      { from: 0, to: 3 },
      { from: 3, to: 7 },
    ]);
    expect(scale.y).toMatchObject({ domainMin: 0, domainMax: 9 });
  });

  it('skips ambiguous categories and preserves series slots when a metric or range is invalid', () => {
    const row = {
      category: 'A',
      measures: [NaN, 0],
      targets: [Infinity, -3],
      ranges: [8, 3, 10],
    };
    Bullet({ ...options, locale: 'zh-CN' }).render({
      data: [
        { category: 'A' },
        row,
        { category: 'B', targets: [25], ranges: [20, 30] },
        { category: 'C', measures: [200] },
        { category: 'C', measures: [300] },
        { category: 'C', measures: [100] },
      ],
    });
    const { scale, children } = chartOptions.at(-1);
    expect(scale.x.domain).toEqual(['A', 'B']);
    expect(scale.y).toMatchObject({ domainMin: -3, domainMax: 30 });
    const rows = children.at(-1).data;
    expect(rows).toHaveLength(2);
    expect(rows[0].ranges).toEqual([]);
    expect(rows[0].measures).toMatchObject([{ name: '实际值 2', order: 1, value: 0 }]);
    expect(rows[0].targets).toMatchObject([{ name: '目标 2', order: 1, value: -3 }]);
    expect(row.ranges).toEqual([8, 3, 10]);
  });

  it('does not substitute a neutral track for an invalid range or label a secondary measure as primary', () => {
    const missingBoundary = new Array<number>(2);
    missingBoundary[1] = 25;
    Bullet(options).render({
      data: [
        { category: 'Invalid', measures: [NaN, 28], ranges: [40, 25] },
        { category: 'Omitted', measures: [30] },
        { category: 'Missing boundary', measures: [26], ranges: missingBoundary },
      ],
    });
    const [track, bands, actual] = chartOptions.at(-1).children;
    expect(track.data.map(({ category }: { category: string }) => category)).toEqual(['Omitted']);
    expect(bands.data).toEqual([]);
    expect(actual.scale.color.domain).toEqual(['Actual', 'Actual 2']);
    expect(actual.labels[0].text(actual.data[0])).toBe('');
  });
});
