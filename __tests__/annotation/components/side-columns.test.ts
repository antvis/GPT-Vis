import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Bar } from '../../../src/vis/bar';
import { Bullet } from '../../../src/vis/bullet';
import { Column } from '../../../src/vis/column';
import { Scatter } from '../../../src/vis/scatter';
import { chartOptions } from '../../helpers/renderers';

vi.mock('@antv/g2', async (importOriginal) => {
  const { mockAnnotationRenderer } = await import('../../helpers/renderers');
  return mockAnnotationRenderer(await importOriginal());
});

const options = { container: {} as HTMLElement, width: 600, height: 400 };

beforeEach(() => {
  chartOptions.length = 0;
});

const columns = [{ field: 'context', title: 'Context' }];
const sideColumns = { type: 'sideColumns', columns } as const;

it('keeps headerless values aligned in mini bullets without duplicating tooltip entries', () => {
  Bullet({ ...options, width: 302, height: 76 }).render({
    data: [{ category: 'A', measures: [-1], targets: [3], total: '-1 kg' }],
    mini: true,
    annotations: [
      {
        type: 'sideColumns',
        columns: [{ field: 'total', title: '', align: 'right', tooltip: false }],
      },
    ],
  });
  const spec = chartOptions.at(-1);
  expect(spec.insetTop).toBe(0);
  expect(spec.children.at(-2).tooltip.items).toHaveLength(2);
  const details = spec.children.at(-1);
  expect(details.style.textAlign).toBe('right');
  expect(details.style.visibility()).toBe('visible');
  expect(details.data[0].text).toBe('-1 kg');
});

it('fits mini rows to the label font after subtracting the measured header', () => {
  const chart = Bullet({ ...options, width: 320, height: 150 });
  const data = ['A', 'B', 'C'].map((category) => ({ category, measures: [1], context: '1 kg' }));
  for (const [fontSize, visibility] of [
    [12, 'visible'],
    [24, 'hidden'],
  ] as const) {
    chart.render({ data, mini: true, style: { label: { fontSize } }, annotations: [sideColumns] });
    const { children, insetTop } = chartOptions.at(-1);
    children[0].children([], {}, { innerWidth: 180, innerHeight: 100, insetTop });
    expect(children.at(-2).style.visibility()).toBe(visibility);
    expect(children.at(-1).style.visibility()).toBe(visibility);
  }
});

it('uses the field as tooltip fallback for a headerless column', () => {
  const data = [{ y: 'A', x: 5, value: '5%' }];
  Scatter(options).render({
    data,
    annotations: [
      { type: 'sideColumns', columns: [{ field: 'value', title: '', align: 'center' }] },
    ],
  });
  const [point, detail] = chartOptions.at(-1).children;
  expect(detail.style.textAlign).toBe('center');
  expect(point.tooltip.items.at(-1)(data[0])).toEqual({ name: 'value', value: '5%' });
});

describe('scatter side columns', () => {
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
