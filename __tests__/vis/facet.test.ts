import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GPTVis, type FacetConfig } from '../../src';
import { PanelElement } from '../helpers/panel-element';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async (importOriginal) => {
  const { mockAnnotationRenderer } = await import('../helpers/renderers');
  return mockAnnotationRenderer(await importOriginal());
});
vi.mock('@antv/t8', async () => ({ Text: (await import('../helpers/renderers')).MockText }));
vi.mock('@antv/component', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  measureTextWidth: (text: string) => text.length * 7.2,
}));

function setup() {
  const container = new PanelElement();
  const vis = new GPTVis({ container: container as unknown as HTMLElement, locale: 'en-US' });
  return { render: vis.render.bind(vis), destroy: vis.destroy.bind(vis), container };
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

describe('facet', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });

  it('keeps group colors on hollow points in the overall and individual panels', () => {
    setup().render({
      type: 'facet',
      theme: 'paper',
      by: 'group',
      includeOverall: true,
      chart: { type: 'scatter' },
      data: [
        { group: 'Adelie', x: 38, y: 190 },
        { group: 'Gentoo', x: 49, y: 220 },
      ],
    });
    expect(chartOptions).toHaveLength(3);
    for (const { encode, style } of chartOptions) {
      expect(encode.color).toBe('group');
      expect(style.shape).toBe('hollow');
      expect(style).not.toHaveProperty('stroke');
    }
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

  it('fits each panel independently while keeping a single pooled fit and shared axes', () => {
    const { render } = setup();
    const data = [
      { group: 'East', x: 1, y: 8 },
      { group: 'East', x: 2, y: 9 },
      { group: 'South', x: 4, y: 2 },
      { group: 'South', x: 5, y: 3 },
    ];
    render({
      type: 'facet',
      by: 'group',
      includeOverall: true,
      data,
      chart: { type: 'scatter', annotations: [{ type: 'trendLine' }] },
    });
    const views = chartOptions.filter(({ type }) => type === 'view');
    expect(views).toHaveLength(3);
    for (const { children } of views) {
      expect(children).toHaveLength(2);
      expect(children[0].style).toMatchObject({ fillOpacity: 0.3, strokeOpacity: 0.3 });
      expect(children[1].style).not.toHaveProperty('strokeOpacity');
      expect(children[0].scale).toMatchObject({ x: { domain: [1, 5] }, y: { domain: [2, 9] } });
    }
    expect(views.map(({ children }) => children[1].data)).toEqual([
      [
        { x: 1, y: expect.closeTo(8.9) },
        { x: 5, y: expect.closeTo(2.1) },
      ],
      [
        { x: 1, y: 8 },
        { x: 2, y: 9 },
      ],
      [
        { x: 4, y: 2 },
        { x: 5, y: 3 },
      ],
    ]);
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

  it('accepts undefined optional properties on a facet template', () => {
    setup().render({
      type: 'facet',
      by: 'region',
      chart: { type: 'column', stack: undefined, group: undefined, annotations: undefined },
      data: [{ region: 'East', category: 'A', value: 1 }],
    });
    expect(chartOptions[0].transform).toEqual([]);
  });

  it.each([
    [{ ...facet, overall: true }, 'overall'],
    [{ ...facet, chart: { type: 'pie' } }, 'chart.type'],
    [{ ...facet, chart: { type: 'scatter', data: [] } }, 'chart.data'],
    [{ ...facet, chart: { type: 'line' } }, 'includeOverall'],
  ] as const)('rejects invalid config %# without replacing prior content', (input, path) => {
    const { render, container } = setup();
    render(facet);
    const previous = container.children[0];
    expect(() => render(input)).toThrow(path);
    expect(container.children[0]).toBe(previous);
    expect(chartOptions).toHaveLength(3);
  });
});
