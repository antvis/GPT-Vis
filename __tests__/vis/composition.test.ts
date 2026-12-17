import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  Composition,
  prepareComposition,
  type ConcatConfig,
  type FacetConfig,
} from '../../src/vis/composition';
import { chartOptions, MockElement } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));
vi.mock('@antv/component', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  measureTextWidth: (text: string) => text.length * 7.2,
}));

class PanelElement extends MockElement {
  ownerDocument = { createElement: () => new PanelElement() };

  constructor() {
    super();
    Object.assign(this.style, { setProperty: vi.fn() });
  }

  append(child: MockElement) {
    this.appendChild(child);
  }
}

function setup() {
  const container = new PanelElement();
  const composition = Composition({
    container: container as unknown as HTMLElement,
    locale: 'en-US',
  });
  const render = (config: ConcatConfig | FacetConfig) =>
    composition.render(prepareComposition(config, 'en-US'));
  return { ...composition, render, container };
}

const facet: FacetConfig = {
  type: 'facet',
  by: 'stratum',
  includeOverall: true,
  data: [
    { stratum: 'South', x: 3, y: 7 },
    { stratum: 'North', x: 1, y: 4 },
    { stratum: 'South', x: 3, y: 7 },
  ],
  chart: { type: 'scatter' },
};

describe('panel composition', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });

  it('shares the signed stack extents and ticks across column panels', () => {
    const { render } = setup();
    render({
      type: 'concat',
      shareScales: ['value'],
      charts: [
        {
          type: 'column',
          label: false,
          stack: true,
          data: [
            { category: 'A', value: -8, group: 'a' },
            { category: 'A', value: -7, group: 'b' },
          ],
        },
        { type: 'column', label: false, data: [{ category: 'B', value: 20 }] },
      ],
    });
    const scale = { domain: [-15, 20], nice: false, tickCount: 5 };
    expect(chartOptions.map(({ scale }) => scale.y)).toEqual([scale, scale]);
    expect(chartOptions.map(({ children }) => children[0].data[0].category)).toEqual(['A', 'B']);
    expect(chartOptions.map(({ children }) => children[1].data)).toEqual([[0], [0]]);
  });

  it('keeps the bar scales independent when share is omitted', () => {
    const { render } = setup();
    render({
      type: 'concat',
      charts: [
        { type: 'bar', data: [{ category: 'A', value: -10 }] },
        { type: 'bar', data: [{ category: 'B', value: 30 }] },
      ],
    });
    expect(chartOptions[0].scale.y).not.toEqual(chartOptions[1].scale.y);
  });

  it('renders independent mixed children, inheriting styles without overwriting local overrides', () => {
    const { render, container } = setup();
    render({
      type: 'concat',
      title: 'Revenue',
      style: { palette: ['#176957'], backgroundColor: '#fafafa' },
      charts: [
        {
          type: 'line',
          data: [
            { time: 1, value: 2 },
            { time: 2, value: 5 },
          ],
        },
        { type: 'pie', data: [{ category: 'B', value: 2 }], style: { palette: ['#be6700'] } },
        { type: 'scatter', data: [{ x: 1, y: 2 }] },
      ],
    });
    expect(container.children[0].children[0].children[0].textContent).toBe('Revenue');
    expect(chartOptions.map((c) => c.theme.category10[0])).toEqual([
      '#176957',
      '#be6700',
      '#176957',
    ]);
    expect(chartOptions[1].theme.view.viewFill).toBe('#fafafa');
    expect(chartOptions[1].coordinate.type).toBe('theta');
  });

  it('shares only the value axis across compatible types', () => {
    setup().render({
      type: 'concat',
      shareScales: ['value'],
      charts: [
        { type: 'column', label: false, data: [{ category: 'A', value: 20 }] },
        {
          type: 'line',
          data: [
            { time: 1, value: 30 },
            { time: 2, value: 35 },
          ],
        },
      ],
    });
    for (const { scale } of chartOptions) {
      expect(scale.y.domain).toEqual([0, 35]);
      expect(scale.x).toBeUndefined();
    }
    const [column, line] = chartOptions;
    expect(line.paddingTop).toBe(column.paddingTop);
    expect(line.paddingBottom).toBe(column.paddingBottom);
  });

  it('shares categories without synthesizing rows, with stable group colors', () => {
    const { render, container } = setup();
    render({
      type: 'facet',
      by: 'region',
      chart: { type: 'bar', group: true, style: { palette: ['#156578', '#ae541f'] } },
      data: [
        { region: 'North', category: 'A', value: 20, group: 'first' },
        { region: 'North', category: 'B', value: 10, group: 'second' },
        { region: 'South', category: 'B', value: 15, group: 'second' },
      ],
    });
    const [north, south] = chartOptions;
    expect(south.scale.x.domain).toEqual(['A', 'B']);
    expect(south.scale.y).toEqual(north.scale.y);
    expect(south.data).toHaveLength(1);
    expect(south.scale.color.range[0]).toBe(north.scale.color.range[1]);
    expect(chartOptions.map((c) => c.legend)).toEqual([false, false]);
    const [legend, grid] = container.children[0].children;
    expect(grid.children).toHaveLength(2);
    expect(
      legend.children.map(({ children }) => [
        children[1].textContent,
        children[0].style.backgroundColor,
      ]),
    ).toEqual([
      ['first', '#156578'],
      ['second', '#ae541f'],
    ]);
  });

  it('computes area stacks per facet and shares numeric time', () => {
    setup().render({
      type: 'facet',
      by: 'region',
      chart: { type: 'area', stack: true },
      data: [
        { region: 'North', time: 1, value: 12, group: 'a' },
        { region: 'North', time: 1, value: 14, group: 'b' },
        { region: 'South', time: 1, value: 20, group: 'a' },
        { region: 'South', time: 3, value: 17, group: 'a' },
      ],
    });
    for (const { scale } of chartOptions) {
      expect(scale.y.domain).toEqual([0, 26]);
      expect(scale.x.domain).toEqual([1, 3]);
    }
  });

  it('does not force line-only panels to zero or reorder time labels', () => {
    setup().render({
      type: 'facet',
      by: 'region',
      chart: { type: 'line' },
      data: [
        { region: 'North', time: 'Jan', value: 81 },
        { region: 'North', time: 'Feb', value: 86 },
        { region: 'South', time: 'Mar', value: 89 },
      ],
    });
    expect(chartOptions[1].scale).toMatchObject({
      x: { domain: ['Jan', 'Feb', 'Mar'] },
      y: { domain: [81, 89] },
    });
  });

  it('facets by first appearance with shared axes and the unchanged full sample first', () => {
    const { container, render, destroy } = setup();
    render(facet);
    expect(
      container.children[0].children[0].children.map(({ attributes }) => attributes['aria-label']),
    ).toEqual(['Overall', 'South', 'North']);
    expect(chartOptions.map(({ data }) => data)).toEqual([
      facet.data,
      [facet.data[0], facet.data[2]],
      [facet.data[1]],
    ]);
    for (const { scale } of chartOptions) {
      expect(scale).toMatchObject({ x: { domain: [1, 3] }, y: { domain: [4, 7] } });
    }

    render({ ...facet, includeOverall: false });
    expect(container.children).toHaveLength(1);
    expect(container.children[0].children[0].children).toHaveLength(2);
    destroy();
    expect(container.children).toHaveLength(0);
  });

  it('rejects incomplete pairs and missing stratum labels', () => {
    const { render } = setup();
    expect(() => render({ ...facet, data: [{ x: 1, y: NaN, stratum: 'North' }] })).toThrow(
      'data[0].y',
    );
    expect(() => render({ ...facet, data: [{ x: 1, y: 4, stratum: ' ' }] })).toThrow(
      'data[0].stratum',
    );
  });

  it.each([
    [{ ...facet, overall: true }, 'overall'],
    [{ ...facet, chart: { type: 'pie' } }, 'chart.type'],
    [{ ...facet, chart: { type: 'scatter', data: [] } }, 'chart.data'],
    [{ ...facet, chart: { type: 'line' } }, 'includeOverall'],
    [{ type: 'concat', charts: [facet] }, 'charts[0].type'],
    [
      { type: 'concat', shareScales: ['value'], charts: [{ type: 'pie', data: [] }] },
      'charts[0].type',
    ],
    [
      { type: 'concat', charts: [{ type: 'area', data: [{ time: 'Jan', value: null }] }] },
      'charts[0].data[0].value',
    ],
  ] as const)('rejects invalid config %# without replacing prior content', (input, path) => {
    const { render, container } = setup();
    render(facet);
    const previous = container.children[0];
    expect(() => render(input as unknown as ConcatConfig)).toThrow(path);
    expect(container.children[0]).toBe(previous);
    expect(chartOptions).toHaveLength(3);
  });
});
