import type * as G2 from '@antv/g2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GPTVis, type LineConfig } from '../../src';
import { createVisWrapper } from '../../src/vis-wrapper';
import { PanelElement } from '../helpers/panel-element';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async (original) => {
  const { stdlib } = await original<typeof G2>();
  const { MockChart } = await import('../helpers/renderers');
  return {
    Chart: class extends MockChart {
      getContext() {
        return { library: stdlib() };
      }
    },
  };
});
vi.mock('@antv/t8', async () => ({ Text: (await import('../helpers/renderers')).MockText }));
vi.mock('../../src/vis-wrapper', () => ({ createVisWrapper: vi.fn() }));
vi.mock('@antv/component', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  measureTextWidth: (text: string) => text.length * 7.2,
}));

function setup() {
  const container = new PanelElement();
  const vis = new GPTVis({ container: container as unknown as HTMLElement, locale: 'en-US' });
  return { render: vis.render.bind(vis), destroy: vis.destroy.bind(vis), container };
}

describe('concat', () => {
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
  });

  it('keeps the bar scales independent when shareScales is omitted', () => {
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

  it('aligns mixed panels using the largest rotated label and title budget', () => {
    setup().render({
      type: 'concat',
      shareScales: ['value'],
      charts: [
        { type: 'line', data: [{ time: 1, value: 1 }] },
        {
          type: 'column',
          axisXTitle: 'Department',
          data: Array.from({ length: 14 }, (_, i) => ({
            category: `Department number ${i}`,
            value: i,
          })),
        },
      ],
    });
    const [line, column] = chartOptions;
    expect(column.axis.x.labelTransform()).toBe('rotate(90)');
    expect(column.paddingBottom).toBeGreaterThan(column.axis.x.labelWordWrapWidth() + 28);
    expect(line.paddingBottom).toBe(column.paddingBottom);
  });

  it('keeps the last chart and wrapper state when a child fails during preparation', () => {
    const container = new PanelElement() as unknown as HTMLElement;
    const update = vi.fn();
    const setChartRef = vi.fn();
    vi.mocked(createVisWrapper).mockReturnValue({
      chartContainer: container,
      update,
      setChartRef,
      destroy: vi.fn(),
    });
    const vis = new GPTVis({ container, wrapper: true });
    const bar = { type: 'bar', data: [{ category: 'East', value: 20 }] };
    const invalid = { ...bar, annotations: [{ type: 'unsupported' }] };
    vis.render({ type: 'concat', charts: [bar] });
    const previous = container.children[0];
    update.mockClear();
    setChartRef.mockClear();
    for (const config of [
      { type: 'concat', charts: [bar, invalid] },
      {
        type: 'facet',
        by: 'category',
        chart: { type: 'bar', annotations: invalid.annotations },
        data: bar.data,
      },
    ]) {
      expect(() => vis.render(config)).toThrow('Unsupported bar annotation type');
      expect(container.children).toHaveLength(1);
      expect(container.children[0]).toBe(previous);
      expect(update).not.toHaveBeenCalled();
      expect(setChartRef).not.toHaveBeenCalled();
    }
    const next = { type: 'facet', by: 'category', chart: { type: 'bar' }, data: bar.data };
    vis.render(next);
    expect(update).toHaveBeenCalledWith(next, 'facet');
    expect(container.children).toHaveLength(1);
    expect(container.children[0]).not.toBe(previous);
    vis.destroy();
    expect(container.children).toHaveLength(0);
  });

  it('treats undefined optional child properties as omitted', () => {
    setup().render({
      type: 'concat',
      charts: [
        {
          type: 'bar',
          data: [{ category: 'A', value: 1 }],
          group: undefined,
          stack: undefined,
          annotations: undefined,
        },
      ],
    });
    expect(chartOptions[0].transform).toEqual([]);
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
  });

  it.each([true, false])('shares annotation-expanded bounds only when requested (%s)', (shared) => {
    const data = [
      { time: 'Jan', value: 20 },
      { time: 'Feb', value: 40 },
    ];
    const annotated: LineConfig & { type: 'line' } = {
      type: 'line',
      data,
      annotations: [{ type: 'rangeInside', range: [0, 100] }],
    };
    setup().render({
      type: 'concat',
      ...(shared ? { shareScales: ['value'] as ['value'] } : {}),
      charts: [{ type: 'line', data }, annotated],
    });
    const independent = chartOptions[0].scale.y;
    const expanded = chartOptions.at(-1).children[0].scale.y;
    expect(expanded.domain).toEqual([0, 100]);
    if (shared) expect(independent).toEqual(expanded);
    else expect(independent.domain).toBeUndefined();
  });

  it.each([
    [
      {
        type: 'concat',
        charts: [{ type: 'bar', data: [{ category: 'A', value: 1 }], annotations: null }],
      },
      'charts[0].annotations',
    ],
    [
      { type: 'concat', charts: [{ type: 'bar', data: [{ category: 'A', value: 1 }], stack: 0 }] },
      'charts[0].stack',
    ],
    [{ type: 'concat', charts: [{ type: 'facet' }] }, 'charts[0].type'],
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
    render({ type: 'concat', charts: [{ type: 'bar', data: [{ category: 'East', value: 20 }] }] });
    const previous = container.children[0];
    expect(() => render(input)).toThrow(path);
    expect(container.children).toEqual([previous]);
  });
});
