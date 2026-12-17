import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ScatterConfig } from '../../src';
import { bindAnnotations } from '../../src/annotation';
import { Bar } from '../../src/vis/bar';
import { Column } from '../../src/vis/column';
import { Scatter } from '../../src/vis/scatter';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async (importOriginal) => {
  const original = await importOriginal<typeof import('@antv/g2')>();
  const { MockChart } = await import('../helpers/renderers');
  return {
    ...original,
    Chart: class extends MockChart {
      constructor(private optionsInput: { width: number; height: number }) {
        super();
      }
      getContainer() {
        return { clientWidth: this.optionsInput.width, clientHeight: this.optionsInput.height };
      }
      getContext() {
        return { library: original.stdlib() };
      }
    },
  };
});
vi.mock('../../src/annotation', async (original) => ({
  bindAnnotations: vi.fn((await original<typeof import('../../src/annotation')>()).bindAnnotations),
}));

const options = { container: {} as HTMLElement, width: 600, height: 400 };
const columns = [{ field: 'context', title: 'Context' }];
const sideColumns = { type: 'sideColumns', columns } as const;

beforeEach(() => {
  chartOptions.length = 0;
  vi.clearAllMocks();
});

describe('category scatter', () => {
  it('uses a band for numeric-looking category names and retains the source fields', () => {
    interface Row {
      x: number;
      y: string;
      label?: string;
    }
    const data: Row[] = [
      { y: '001', x: 0.425, label: 'Strong' },
      { y: '1', x: 0 },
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

  it('selectively connects pairs, dodges ties only along the category, and preserves their values', () => {
    const data = [
      { y: 'Tie', x: 1, group: 'B' },
      { y: 'Tie', x: 1, group: 'A' },
      { y: 'Pair', x: -2, group: 'B' },
      { y: 'Pair', x: 4, group: 'A' },
      { y: 'Single', x: 3, group: 'A' },
      { y: 'Duplicate', x: 4, group: 'A' },
      { y: 'Duplicate', x: 6, group: 'A' },
      { y: 'Duplicate', x: 8, group: 'B' },
    ];
    Scatter(options).render({
      data,
      annotations: [{ type: 'dumbbell' }, { type: 'thresholdX', threshold: 3 }],
      label: true,
      axisXTitle: 'Conversion',
      axisYTitle: 'Cohort',
    });
    const {
      axis,
      children: [points, path, threshold],
    } = chartOptions.at(-1);
    expect(axis).toMatchObject({
      x: { title: 'Conversion' },
      y: { title: 'Cohort', labelWordWrap: true },
    });
    expect(points.scale).toMatchObject({ x: { nice: true }, y: { type: 'band' } });
    expect(bindAnnotations).toHaveBeenLastCalledWith(
      expect.objectContaining({
        mapping: { x: 'x', y: 'y', series: 'group', data },
      }),
    );
    expect(path.data).toEqual([
      { y: 'Pair', group: 'B' },
      { y: 'Pair', group: 'A' },
    ]);
    expect(threshold.data).toEqual([{ x: 3 }]);
    expect(points.data).toEqual(data);
    expect(points.encode.y).toBe('y');
    expect(points.encode.dx).toBeUndefined();
    expect(points.encode.dy(data[0])).toBeGreaterThan(0);
    expect(points.encode.dy(data[1])).toBe(-points.encode.dy(data[0]));
    expect(data.slice(2).map(points.encode.dy)).toEqual(Array(6).fill(0));
    expect(data.slice(0, 2).map(points.labels[0].position)).toEqual(['bottom', 'top']);
    expect(data.slice(0, 2).map(points.labels[0].text)).toEqual(['1', '1']);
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

  it('does not enable labels just because a data row has label text', () => {
    const scatter = Scatter(options);
    const data = [{ x: 1, y: 9, label: 'Show only on request' }];
    scatter.render({ data });
    expect(chartOptions.at(-1).labels).toBeUndefined();
    scatter.render({ data, label: false });
    expect(chartOptions.at(-1).labels).toEqual([]);
  });

  it('requires columns rather than accepting the old fields name as an alias', () => {
    expect(() =>
      Scatter(options).render({
        data: [{ x: 1, y: 'A' }],
        annotations: [{ type: 'sideColumns', fields: columns }],
      } as never),
    ).toThrow('sideColumns needs columns');
  });

  it('rebuilds details by category after callers sort or filter input, without duplicate cells', () => {
    const scatter = Scatter(options);
    const data = [
      { y: 'A', x: 1 },
      { y: 'B', x: 2, context: 0 },
      { y: 'A', x: 3, context: 'available' },
      { y: 'C', x: 4, context: 'excluded' },
    ];
    const text = () =>
      chartOptions.at(-1).children.find((mark: { type: string }) => mark.type === 'text');
    scatter.render({ data, annotations: [sideColumns] });
    expect(text().data).toEqual([
      { category: 'A', text: 'available' },
      { category: 'B', text: '0' },
      { category: 'C', text: 'excluded' },
    ]);
    scatter.render({ data: [data[1], data[2]], annotations: [sideColumns] });
    expect(text().data).toEqual([
      { category: 'B', text: '0' },
      { category: 'A', text: 'available' },
    ]);
    expect(text()).toMatchObject({
      encode: { x: 1, y: 'category' },
      scale: { x: { independent: true } },
    });
  });

  it('keeps narrow category details in the tooltip without reserving plot space', () => {
    const data = [{ y: 'A', x: 12, context: '1,000' }];
    Scatter({ ...options, width: 320 }).render({ data, annotations: [sideColumns], label: true });
    const spec = chartOptions.at(-1);
    const [point, text] = spec.children;
    expect(spec.insetTop).toBe(0);
    expect(text.style.visibility()).toBe('hidden');
    expect(point.tooltip.items[1](data[0])).toEqual({ name: 'Context', value: '1,000' });
    expect(point.labels[0].text(data[0])).toBe('12');
  });

  it('draws one distinct category detail and skips conflicting values', () => {
    const data = [
      { y: 'A', x: 1, context: 'shared' },
      { y: 'A', x: 2, context: 'shared' },
      { y: 'B', x: 3, context: 'first' },
      { y: 'B', x: 4, context: 'other' },
    ];
    Scatter(options).render({ data, annotations: [sideColumns] });
    const [points, text] = chartOptions.at(-1).children;
    expect(text.data).toEqual([
      { category: 'A', text: 'shared' },
      { category: 'B', text: '' },
    ]);
    expect(points.tooltip.items[1](data[2])).toEqual({ name: 'Context', value: '-' });
  });
});

it.each([true, false])('keeps the detail tooltip with Pareto (details first: %s)', (first) => {
  const pareto = { type: 'pareto', threshold: 0.8 } as const;
  const data = [{ category: 'A', value: 1, context: '120 orders' }];
  Column(options).render({
    data,
    annotations: first ? [sideColumns, pareto] : [pareto, sideColumns],
  });
  const [column] = chartOptions.at(-1).children;
  expect(column.tooltip.items.map((item: (row: object) => unknown) => item(data[0]))).toEqual([
    { name: 'Individual share', value: '100%' },
    { name: 'Context', value: '120 orders' },
  ]);
});

describe.each([Bar, Column])('category details on intervals', (chart) => {
  it('preserves details in tooltips without taking plot space at narrow widths', () => {
    const data = [{ category: 'A', value: 11, context: '1,320 active users' }];
    chart({ ...options, width: 300 }).render({ data, annotations: [sideColumns] });
    const spec = chartOptions.at(-1);
    expect(spec.insetTop).toBe(0);
    expect(spec.interaction.legendFilter).toBeUndefined();
    expect(spec.children[1].style.visibility()).toBe('hidden');
    expect(spec.children[0].tooltip.items[1](data[0])).toEqual({
      name: 'Context',
      value: '1,320 active users',
    });
  });
});
