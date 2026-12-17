import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BulletConfig, GPTVisConfig } from '../../src';
import { Bullet } from '../../src/vis/bullet';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({
  Chart: class extends (await import('../helpers/renderers')).MockChart {
    getContainer() {
      return { clientWidth: 320, clientHeight: 400 };
    }
    getContext() {
      return { library: { 'mark.interval': { props: {} } } };
    }
  },
}));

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

describe('bullet', () => {
  it('uses a common metric scale, contiguous ranges, and neutral tracks for rows without ranges', () => {
    Bullet(options).render(config);
    const spec = chartOptions.at(-1);
    const [track, bands, zero, actual, target] = spec.children;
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

  it('projects vertical ticks and gives each hover band all available row facts', () => {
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
      { name: 'Range 1', value: '−10 - 16' },
      { name: 'Range 2', value: '16 - 40' },
      { name: 'Sample', value: '1,200' },
    ]);
    expect(renderItems(1)).toMatchObject([
      { name: 'Actual', value: '30' },
      { name: 'Sample', value: '-' },
    ]);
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
