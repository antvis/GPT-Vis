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
        columns: [{ field: 'total', title: '', align: 'right' }],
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

it('budgets only populated columns and preserves zero and the surviving alignment', () => {
  Bullet({ ...options, width: 220, height: 128 }).render({
    mini: true,
    data: [{ category: 'A', measures: [1], gap: 0, extra: '' }],
    annotations: [
      {
        type: 'sideColumns',
        columns: [
          { field: 'missing', title: '' },
          { field: 'gap', title: '', align: 'right' },
          { field: 'extra', title: 'Extra' },
        ],
      },
    ],
  });
  const { children, insetTop } = chartOptions.at(-1);
  const details = children.filter(({ type }: { type: string }) => type === 'text');
  expect(insetTop).toBe(0);
  expect(details).toHaveLength(1);
  expect(details[0].data).toEqual([{ category: 'A', text: '0' }]);
  expect(details[0].style.textAlign).toBe('right');
  expect(details[0].style.visibility()).toBe('visible');
});

it('omits an entirely conflicting column and its header', () => {
  Scatter(options).render({
    data: [
      { x: 1, y: 'A', context: 'first' },
      { x: 2, y: 'A', context: 'other' },
    ],
    annotations: [sideColumns],
  });
  const { children, insetTop } = chartOptions.at(-1);
  expect(children).toHaveLength(1);
  expect(insetTop ?? 0).toBe(0);
});

it('spaces stacked details by font size and collapses them when too short', () => {
  const config = {
    mini: true,
    orientation: 'vertical' as const,
    data: [{ category: 'A', measures: [1], gap: '8888', cost: '7777' }],
    style: { label: { fontSize: 28 } },
    annotations: [
      {
        type: 'sideColumns' as const,
        columns: [
          { field: 'gap', title: '' },
          { field: 'cost', title: '' },
        ],
      },
    ],
  };
  Bullet(options).render(config);
  const { children, insetTop } = chartOptions.at(-1);
  expect(insetTop).toBe(74);
  expect(children.at(-2).style.labelTransform()).toBe('translate(0px, -19px)');
  expect(children.at(-1).style.labelTransform()).toBe('translate(0px, -54px)');
  Bullet({ ...options, height: 230 }).render(config);
  const short = chartOptions.at(-1);
  expect(short.insetTop).toBe(0);
  expect(short.children.at(-1).style.visibility()).toBe('hidden');
});

it('centers a headerless column without adding a tooltip item', () => {
  const data = [{ y: 'A', x: 5, value: '5%' }];
  Scatter(options).render({
    data,
    annotations: [
      { type: 'sideColumns', columns: [{ field: 'value', title: '', align: 'center' }] },
    ],
  });
  const [point, detail] = chartOptions.at(-1).children;
  expect(detail.style.textAlign).toBe('center');
  expect(point.tooltip.items).toHaveLength(1);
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

  it('collapses narrow category details without changing the tooltip or labels', () => {
    const data = [{ y: 'A', x: 12, context: '1,000' }];
    Scatter({ ...options, width: 320 }).render({ data, annotations: [sideColumns], label: true });
    const spec = chartOptions.at(-1);
    const [point, text] = spec.children;
    expect(spec.insetTop).toBe(0);
    expect(text.style.visibility()).toBe('hidden');
    expect(point.tooltip.items).toHaveLength(1);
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
    expect(points.tooltip.items).toHaveLength(1);
  });
});

describe.each([Bar, Column])('category details on intervals', (chart) => {
  it('collapses details without adding tooltip items at narrow widths', () => {
    const data = [{ category: 'A', value: 11, context: '1,320 active users' }];
    chart({ ...options, width: 300 }).render({ data, annotations: [sideColumns] });
    const spec = chartOptions.at(-1);
    expect(spec.insetTop).toBe(0);
    expect(spec.interaction.legendFilter).toBeUndefined();
    expect(spec.children[1].style.visibility()).toBe('hidden');
    expect(spec.children[0].tooltip.items).toHaveLength(1);
  });
});
