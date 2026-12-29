import { Chart } from '@antv/g2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HeatmapConfig, HeatmapDataItem } from '../../src';
import { GPTVis, Heatmap, parse } from '../../src';
import { layoutHeatmapLabels } from '../../src/annotation/label';
import type { LabelElement } from '../../src/annotation/runtime/g2';
import { chartOptions, createContainer, MockChart } from '../helpers/renderers';

vi.mock('@antv/component', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  measureTextWidth: (text: string) => text.length * 7.2,
}));
vi.mock('@antv/g2', async () => {
  const { MockChart } = await import('../helpers/renderers');
  class HeatmapChart extends MockChart {
    getContext() {
      return { library: {} };
    }
  }
  return {
    Chart: vi.fn(function () {
      return new HeatmapChart();
    }),
  };
});
vi.mock('@antv/t8', async () => ({ Text: (await import('../helpers/renderers')).MockText }));

const options = { container: createContainer(), width: 640, height: 400 };

beforeEach(() => {
  chartOptions.length = 0;
  vi.restoreAllMocks();
});

describe('heatmap', () => {
  it('renders from vis syntax through the GPTVis registry', () => {
    const syntax = String.raw`vis heatmap
data
  - row East
    column Online
    value -3.5
    label "-112 orders\nz -3.5"`;
    expect(parse(syntax).data).toEqual([
      { row: 'East', column: 'Online', value: -3.5, label: '-112 orders\nz -3.5' },
    ]);
    new GPTVis(options).render(syntax);
    expect(chartOptions.at(-1)).toMatchObject({
      type: 'cell',
      encode: { x: 'column', y: 'row', color: 'value' },
    });
  });

  it('remeasures both label widths when the container shrinks after render', () => {
    const container = Object.assign(createContainer(), { clientWidth: 640 });
    Heatmap({ ...options, container }).render({
      data: [
        { row: 'Northern region', column: 'Online', value: 2 },
        { row: 'Northern region', column: 'Retail', value: 4 },
      ],
    });
    const { x, y } = chartOptions.at(-1).axis;
    const columnWidth = x.labelWordWrapWidth();
    const rowWidth = y.labelWordWrapWidth();
    container.clientWidth = 320;
    expect(x.labelWordWrapWidth()).toBeLessThan(columnWidth);
    expect(y.labelWordWrapWidth()).toBeLessThan(rowWidth);
  });

  it('reserves row and column bands for missing cells without drawing marks for them', () => {
    const zero = { row: 'First', column: 'Z', value: 0 };
    const present = { row: 'Last', column: 'A', value: 4 };
    Heatmap(options).render({
      data: [
        zero,
        { row: 'Missing', column: 'B', value: null },
        present,
        { row: 'Last', column: 'Z', value: NaN },
      ],
      axisXTitle: 'Channel',
      axisYTitle: 'Region',
    });
    expect(chartOptions.at(-1)).toMatchObject({
      data: [zero, present],
      scale: { x: { domain: ['Z', 'B', 'A'] }, y: { domain: ['First', 'Missing', 'Last'] } },
      axis: {
        x: { title: 'Channel', grid: false, labelMaxLines: 2, labelTextAlign: 'center' },
        y: { title: 'Region', grid: false, labelMaxLines: 1 },
      },
    });
  });

  it.each([
    [[-4.5, 1.2], [-4.5, 0, 4.5], 3],
    [[-4.5, 0], [-4.5, 0], 2],
    [[2, 4.5], [0, 4.5], 2],
    [[0], [0, 1], 2],
    [[], [0, 1], 2],
  ])('chooses the correct color domain for %j', (values, domain, colorCount) => {
    Heatmap(options).render({
      data: values.map((value, i) => ({ row: 'R', column: String(i), value })),
    });
    const spec = chartOptions.at(-1);
    expect(spec.scale.color).toMatchObject({ type: 'linear', nice: false, domain });
    expect(spec.scale.color.tickMethod()).toEqual(domain);
    expect(new Set(spec.scale.color.range).size).toBe(colorCount);
    expect(Boolean(spec.legend)).toBe(values.some((value) => value !== 0));
    expect(spec.interaction.legendFilter).toBe(Boolean(spec.legend));
    if (spec.legend) expect(spec.legend.color).toMatchObject({ showHandle: true, slidable: true });
  });

  it('uses the theme accent for nonnegative scales and semantic colors for signed scales', () => {
    const chart = Heatmap(options);
    const data = [{ row: 'A', column: 'B', value: 4 }];
    const theme = {
      id: 'custom',
      label: 'Custom',
      tokens: {
        category10: ['#7b396f', '#bb8723'],
        colorBackground: '#ffffff',
        colorPositive: '#367651',
        colorNegative: '#af404a',
        colorNeutral: '#000000',
      },
    };
    const scale = () => chartOptions.at(-1).scale.color;
    chart.render({ data, theme });
    expect(scale().range).toEqual(['rgb(214, 214, 214)', '#7b396f']);
    chart.render({ data, theme, style: { palette: ['#124f74'] } });
    expect(scale().range).toEqual(['rgb(214, 214, 214)', '#124f74']);

    const negative = { row: 'A', column: 'C', value: -2 };
    chart.render({ data: [...data, negative], theme });
    expect(scale()).toMatchObject({
      domain: [-4, 0, 4],
      range: ['#af404a', 'rgb(214, 214, 214)', '#367651'],
    });
    chart.render({ data: [negative], theme });
    expect(scale().range).toEqual(['#af404a', 'rgb(214, 214, 214)']);
  });

  it('switches color scales across gallery and legacy themes', () => {
    const chart = Heatmap(options);
    const data = [{ row: 'A', column: 'B', value: 4 }];
    const ranges = (['default', 'dark', 'academy', 'paper', 'pop'] as const).map((theme) => {
      chart.render({ data, theme });
      return chartOptions.at(-1).scale.color.range.join(',');
    });
    expect(new Set(ranges).size).toBe(ranges.length);
  });

  it('uses the resolved theme color for native legend handles', () => {
    const chart = Heatmap(options);
    const data = [{ row: 'A', column: 'B', value: 1 }];
    chart.render({ data });
    const light = chartOptions.at(-1).legend.color;
    chart.render({ data, theme: 'dark' });
    const dark = chartOptions.at(-1).legend.color;
    for (const style of [light, dark]) {
      expect(style).toMatchObject({
        position: 'top',
        layout: { justifyContent: 'flex-end' },
        labelFill: expect.any(String),
        handleMarkerStroke: style.labelFill,
        handleShape: 'basic',
        handleMarkerSymbol: expect.any(Function),
        handleMarkerFill: style.labelFill,
        handleMarkerLineWidth: 1,
        handleMarkerPointerEvents: 'stroke',
        handleMarkerIncreasedLineWidthForHitTesting: 16,
        showHandle: true,
        slidable: true,
      });
    }
    expect(light.handleMarkerStroke).not.toBe(dark.handleMarkerStroke);

    const theme = { id: 'custom', label: 'Custom', tokens: { colorTextSecondary: '#7c3f58' } };
    chart.render({ data, theme });
    expect(chartOptions.at(-1).legend.color).toMatchObject({
      labelFill: '#7c3f58',
      handleMarkerStroke: '#7c3f58',
    });
    chart.render({ data, theme, style: { axis: { labelFill: '#235c53' } } });
    expect(chartOptions.at(-1).legend.color).toMatchObject({
      labelFill: '#235c53',
      handleMarkerStroke: '#235c53',
    });
  });

  it('keeps cell text separate from the color value and supports the shared label config', () => {
    const data: HeatmapDataItem[] = [
      { row: 'A', column: 'B', value: -0.2, label: '−0.20\nn = 250' },
      { row: 'B', column: 'A', value: 0 },
    ];
    const chart = Heatmap(options);
    chart.render({ data, label: { format: '.2f' } });
    const spec = chartOptions.at(-1);
    expect(spec.labels[0].text(data[0])).toBe('−0.20\nn = 250');
    expect(spec.labels[0].text(data[1])).toBe('0.00');
    expect(spec.labels[0].transform).toContainEqual({ type: 'overflowHide' });
    expect(spec.labels[0].pointerEvents).toBe('none');
    expect(spec.style).toMatchObject({ zIndex: 0, shadowBlur: 0 });
    expect(spec.state.active).toMatchObject({ zIndex: 2, shadowBlur: 12, shadowOffsetY: 3 });
    expect(spec.state.active.stroke).toBeUndefined();
    expect(spec.tooltip.title(data[0])).toBe('A / B');
    expect(spec.tooltip.items).toEqual([
      { field: 'value', name: 'Value', valueFormatter: expect.any(Function) },
    ]);
    expect(spec.tooltip.items[0].valueFormatter(12345.6789)).toBe('12,345.6789');
    expect(spec.tooltip.items[0].valueFormatter(0)).toBe('0');
    chart.render({ data, label: false });
    expect(chartOptions.at(-1).labels).toEqual([]);
  });

  it('outlines selected cells without changing fill, opacity, or missing cells', () => {
    const first = { row: 'A', column: 'B', value: 0 };
    const mirror = { row: 'B', column: 'A', value: -1 };
    const other = { row: 'B', column: 'B', value: -1 };
    const missing = { row: 'A', column: 'A', value: null };
    const chart = Heatmap(options);
    chart.render({
      data: [first, mirror, other, missing],
      annotations: [
        {
          type: 'highlight',
          data: [
            { row: 'A', column: 'B' },
            { row: 'B', column: 'A' },
          ],
        },
        {
          type: 'highlight',
          data: { row: 'B', column: 'A' },
          style: { stroke: '#cf9100', lineWidth: 3 },
        },
        { type: 'highlight', data: { row: 'A', column: 'A' } },
      ],
    });
    const [cell] = chartOptions.at(-1).children;
    expect(cell.data).toEqual([first, mirror, other]);
    expect(cell.encode.color).toBe('value');
    expect(cell.style.fill).toBeUndefined();
    expect(cell.style.stroke(other)).toBe('none');
    expect(cell.style.stroke(first)).not.toBe('none');
    expect(cell.style.stroke(mirror)).toBe('#cf9100');
    expect([first, mirror, other].map((row) => cell.style.lineWidth(row))).toEqual([2, 3, 0]);
    expect([first, mirror, other].map((row) => cell.style.zIndex(row))).toEqual([1, 1, 0]);
    expect([first, mirror, other].map((row) => cell.style.opacity(row))).toEqual([1, 1, 1]);
    chart.render({ data: [first] });
    expect(chartOptions.at(-1)).toMatchObject({
      type: 'cell',
      style: { stroke: 'none', lineWidth: 0 },
    });
  });

  it.each([
    [{ type: 'first' }, [1]],
    [{ type: 'last' }, [10]],
    [{ type: 'topN', n: 2 }, [1, 10]],
    [{ type: 'bottomN', n: 2 }, [3, 8]],
    [{ type: 'thresholdHighlight', threshold: 10, inclusive: true }, [1, 4, 10]],
    [{ type: 'rangeInside', range: [7, 9] }, [2, 5, 6, 7, 9]],
    [{ type: 'rangeOutside', range: [6, 10] }, [3, 10]],
    [{ type: 'outlier' }, [3, 10]],
    [{ type: 'contribution', data: { row: 'B' } }, [3, 4, 5]],
  ] satisfies [NonNullable<HeatmapConfig['annotations']>[number], number[]][])(
    'draws %j as cell outlines without adding axis marks',
    (annotation, indices) => {
      const data = [null, 10, 8, 0, 10, 9, 8, 7, 6, 9, 99, null].map((value, i) => ({
        row: 'ABCD'[Math.floor(i / 3)],
        column: String(i % 3),
        value,
      }));
      Heatmap(options).render({ data, annotations: [{ ...annotation, label: '' }] });
      const marks = chartOptions.at(-1).children;
      expect(marks).toHaveLength(1);
      const [cell] = marks;
      const present = data.filter(({ value }) => value !== null);
      expect(cell.data).toEqual(present);
      expect(cell.labels).toHaveLength(1);
      expect(cell.encode.color).toBe('value');
      expect(cell.style.fill).toBeUndefined();
      for (const row of present) {
        expect(cell.style.lineWidth(row)).toBe(indices.includes(data.indexOf(row)) ? 2 : 0);
        expect(cell.style.opacity(row)).toBe(1);
      }
    },
  );

  it.each([
    [{ type: 'first' }, ['First', '', '']],
    [{ type: 'last' }, ['', '', 'Last']],
    [{ type: 'topN', n: 2 }, ['Top 2', 'Top 1', '']],
    [{ type: 'bottomN', n: 2 }, ['Bottom 2', '', 'Bottom 1']],
  ] satisfies [NonNullable<HeatmapConfig['annotations']>[number], string[]][])(
    'renders %j as a compact native annotation without replacing data labels',
    (annotation, text) => {
      const data = [12, 42, -8].map((value, i) => ({ row: 'A', column: String(i), value }));
      Heatmap(options).render({ data, annotations: [annotation] });
      const marks = chartOptions.at(-1).children;
      expect(marks).toHaveLength(1);
      const [values, tags] = marks[0].labels;
      expect(marks[0].data.map(values.text)).toEqual(['12', '42', '\u22128']);
      expect(marks[0].data.map(tags.text)).toEqual(text);
      expect(tags).toMatchObject({
        position: 'top-left',
        annotationInside: true,
        background: false,
        pointerEvents: 'none',
      });
      expect(tags.transform).toContainEqual({ type: 'contrastReverse' });
    },
  );

  const missingRow = { row: 'A' };
  it.each([
    { type: 'first', data: missingRow },
    { type: 'last', data: missingRow },
    { type: 'topN', n: 1, data: missingRow },
    { type: 'bottomN', n: 1, data: missingRow },
    { type: 'thresholdHighlight', threshold: 0, data: missingRow },
    { type: 'rangeInside', range: [0, 1], data: missingRow },
    { type: 'rangeOutside', range: [0, 1], data: missingRow },
    { type: 'outlier', data: missingRow },
    { type: 'contribution', data: missingRow },
  ] satisfies NonNullable<HeatmapConfig['annotations']>)(
    'skips %j targeting an all-missing row without aborting the chart',
    (annotation) => {
      const missing = { row: 'A', column: 'X', value: null };
      const observed = { row: 'B', column: 'X', value: 1 };
      Heatmap(options).render({
        data: [missing, observed],
        annotations: [annotation],
      });
      const spec = chartOptions.at(-1);
      expect(spec.children).toHaveLength(1);
      const [cell] = spec.children;
      expect(cell.scale.y.domain).toEqual(['A', 'B']);
      expect(cell.data).toEqual([observed]);
      expect(cell.style.lineWidth).toBe(0);
      expect(cell.labels).toHaveLength(1);
    },
  );

  it('ranks real zeroes in a mixed selection and still rejects an unknown target', () => {
    const chart = Heatmap(options);
    const data = [
      { row: 'A', column: 'X', value: null },
      { row: 'B', column: 'X', value: 0 },
      { row: 'C', column: 'X', value: 2 },
    ];
    chart.render({
      data,
      annotations: [{ type: 'topN', n: 1, data: [{ row: 'A' }, { row: 'B' }] }],
    });
    const [cell] = chartOptions.at(-1).children;
    expect(cell.data.map(cell.labels[1].text)).toEqual(['Top 1', '']);
    expect(cell.data.map(cell.style.lineWidth)).toEqual([2, 0]);
    expect(() =>
      chart.render({ data, annotations: [{ type: 'topN', n: 1, data: { row: 'Typo' } }] }),
    ).toThrow('selection matches no data');
  });

  it('respects custom annotation text and paint, independently of chart-level labels', () => {
    const data = [
      { row: 'A', column: 'B', value: 42 },
      { row: 'A', column: 'C', value: 12 },
    ];
    Heatmap(options).render({
      data,
      label: false,
      annotations: [
        { type: 'first' },
        { type: 'last', label: 'Custom', style: { labelFill: '#24664c', labelFontSize: 13 } },
      ],
    });
    const [mark] = chartOptions.at(-1).children;
    const [automatic, custom] = mark.labels;
    expect(mark.labels).toHaveLength(2);
    expect(mark.data.map(automatic.text)).toEqual(['First', '']);
    expect(mark.data.map(custom.text)).toEqual(['', 'Custom']);
    expect(custom.fill(mark.data[1])).toBe('#24664c');
    expect(custom.fontSize(mark.data[1])).toBe(13);
    expect(custom.transform).not.toContainEqual({ type: 'contrastReverse' });
  });

  it('hides corner labels that overlap centered text or run outside the cell', () => {
    const makeBounds = (left: number, top: number, right: number, bottom: number) => ({
      min: [left, top],
      max: [right, bottom],
    });
    let bounds = makeBounds(0, 0, 70, 50);
    let centerBounds = makeBounds(23, 18, 48, 32);
    const dependentElement = { getBounds: () => bounds };
    const center = {
      style: { visibility: 'visible' },
      __data__: { dependentElement },
      getAttribute: (name: string) => name === 'text' && '42',
      getElementById: () => ({ getBounds: () => centerBounds }),
    };
    const tag = {
      __data__: { dependentElement },
      getAttribute: (name: string) => name === 'annotationHeatmapTag' || name === 'annotationLabel',
      getElementById: () => ({ getBounds: () => makeBounds(7, 5, 38, 15) }),
      attr: vi.fn(),
    };
    const labels = [center, tag] as unknown as LabelElement[];
    layoutHeatmapLabels(labels);
    expect(tag.attr).toHaveBeenLastCalledWith('visibility', 'visible');
    centerBounds = makeBounds(23, 17, 48, 33);
    layoutHeatmapLabels(labels);
    expect(tag.attr).toHaveBeenLastCalledWith('visibility', 'hidden');
    center.style.visibility = 'hidden';
    layoutHeatmapLabels(labels);
    expect(tag.attr).toHaveBeenLastCalledWith('visibility', 'visible');
    bounds = makeBounds(0, 0, 40, 50);
    layoutHeatmapLabels(labels);
    expect(tag.attr).toHaveBeenLastCalledWith('visibility', 'hidden');
  });

  it('cleans up replaced charts and can be destroyed twice', () => {
    const destroy = vi.spyOn(MockChart.prototype, 'destroy');
    const chart = Heatmap(options);
    chart.render({ data: [] });
    chart.render({ data: [] });
    chart.destroy();
    chart.destroy();
    expect(destroy).toHaveBeenCalledTimes(2);
  });
});

const paint = { zIndex: 2, shadowColor: 'rgba(0, 0, 0, 0.48)', shadowBlur: 12, shadowOffsetY: 3 };

function fakeCell(heatmapValue: number, zIndex: number) {
  const original = { heatmapValue, zIndex, shadowColor: '#123', shadowBlur: 2, shadowOffsetY: 1 };
  const attributes: Record<string, unknown> = { ...original };
  return {
    original,
    attributes,
    getAttribute: (key: string) => attributes[key],
    setAttribute: (key: string, value: unknown) => (attributes[key] = value),
  };
}

function fakeLegend(ribbon?: { getBounds: () => { max: number[] } }) {
  const events = new EventTarget();
  const indicator = { style: { visibility: 'hidden' } };
  const startFill = vi.fn();
  const endFill = vi.fn();
  const nodes = {
    '.legend-indicator': indicator,
    '.legend-ribbon-group': ribbon,
    '.legend-start-handle': { querySelector: () => ({ setAttribute: startFill }) },
    '.legend-end-handle': { querySelector: () => ({ setAttribute: endFill }) },
  };
  return {
    selection: [0, 100] as [number, number],
    indicator,
    startFill,
    endFill,
    querySelector: (name: keyof typeof nodes) => nodes[name],
    getBounds: vi.fn<() => { min: number[]; max: number[] }>(),
    getLocalPosition: vi.fn(() => [16, 20, 0]),
    setLocalPosition: vi.fn<(x: number, y: number, z: number) => void>(),
    showIndicator: vi.fn(() => (indicator.style.visibility = 'visible')),
    addEventListener: vi.fn((type: string, listener: EventListener, capture = false) => {
      events.addEventListener(type, listener, { capture });
    }),
    removeEventListener: vi.fn((type: string, listener: EventListener, capture = false) => {
      events.removeEventListener(type, listener, { capture });
    }),
    emit(type: string, detail?: { value: number }) {
      events.dispatchEvent(Object.assign(new Event(type), { detail }));
    },
  };
}

function setupLegend(
  legend = fakeLegend(),
  layout?: {
    x: number;
    width: number;
    marginRight: number;
    paddingRight: number;
    insetRight: number;
  },
) {
  const owner = new EventTarget();
  const removeDocumentListener = vi.spyOn(owner, 'removeEventListener');
  const events = new EventTarget();
  const render = () => events.dispatchEvent(new Event('afterrender'));
  const chart = {
    options: vi.fn(),
    render: vi.fn(render),
    destroy: vi.fn(),
    on: vi.fn(events.addEventListener.bind(events)),
    off: vi.fn(events.removeEventListener.bind(events)),
    getContainer: () => container,
    getContext: () => ({ canvas: { document: scene }, views: layout ? [{ layout }] : undefined }),
    getScaleByChannel: () => ({ map: (value: number) => `rgb(${value}, 0, 0)` }),
  };
  const low = fakeCell(20, 1);
  const sameValue = fakeCell(20, 0);
  const high = fakeCell(60, 0);
  const scene = {
    querySelector: vi.fn(() => legend),
    getElementsByClassName: vi.fn(() => [low, sameValue, high]),
  };
  vi.mocked(Chart).mockImplementationOnce(function () {
    return chart as unknown as Chart;
  });
  const container = Object.assign(createContainer(), { ownerDocument: owner });
  const heatmap = Heatmap({ container });
  heatmap.render({
    data: [0, 20, 20, 60, 100].map((value, i) => ({ row: 'A', column: String(i), value })),
  });
  return {
    chart,
    owner,
    removeDocumentListener,
    render,
    destroy: heatmap.destroy,
    legend,
    scene,
    low,
    sameValue,
    high,
  };
}

describe('heatmap legend probe', () => {
  it('aligns the ribbon as far as its labels fit, without resizing the plot', () => {
    let legendX = 16;
    let legendRight = 282;
    const layout = { x: 0, width: 316, marginRight: 16, paddingRight: 0, insetRight: 0 };
    const ribbon = { getBounds: () => ({ max: [legendX + 274] }) };
    const legend = fakeLegend(ribbon);
    legend.getBounds.mockImplementation(() => ({ min: [legendX], max: [legendX + legendRight] }));
    legend.getLocalPosition.mockImplementation(() => [legendX, 20, 0]);
    legend.setLocalPosition.mockImplementation((x) => {
      legendX = x;
    });

    const { chart, render, destroy } = setupLegend(legend, layout);
    expect(chart.options.mock.lastCall?.[0]).not.toHaveProperty('marginRight');
    expect(legend.setLocalPosition).toHaveBeenLastCalledWith(26, 20, 0);
    render();
    expect(legend.setLocalPosition).toHaveBeenCalledTimes(1);
    layout.width = 296;
    render();
    expect(legend.setLocalPosition).toHaveBeenLastCalledWith(6, 20, 0);
    legendRight = 294;
    render();
    expect(legend.setLocalPosition).toHaveBeenLastCalledWith(2, 20, 0);
    legendRight = 304;
    render();
    expect(legend.setLocalPosition).toHaveBeenCalledTimes(3);
    destroy();
  });

  it('samples nearby cells within the selection, including zero and ties', () => {
    const { legend, scene, destroy } = setupLegend();
    scene.getElementsByClassName.mockReturnValue([
      fakeCell(23, 0),
      fakeCell(21, 0),
      fakeCell(0, 0),
    ]);
    legend.emit('indicate', { value: 22 });
    expect(legend.showIndicator).toHaveBeenLastCalledWith(21, '21');
    legend.emit('indicate', { value: 0 });
    expect(legend.showIndicator).toHaveBeenLastCalledWith(0, '0');
    legend.selection = [22, 100];
    legend.emit('valuechange');
    legend.emit('indicate', { value: 22 });
    expect(legend.showIndicator).toHaveBeenLastCalledWith(23, '23');

    legend.emit('indicate', { value: 21 });
    legend.emit('indicate', { value: 50 });
    expect(legend.showIndicator).toHaveBeenCalledTimes(3);
    expect(legend.indicator.style.visibility).toBe('hidden');
    destroy();
  });

  it('restores original cell paint when a probe changes or leaves', () => {
    const { legend, low, sameValue, high, destroy } = setupLegend();
    legend.emit('indicate', { value: 21 });
    expect(legend.showIndicator).toHaveBeenLastCalledWith(20, '20');
    expect(low.attributes).toMatchObject(paint);
    expect(sameValue.attributes).toMatchObject(paint);
    expect(high.attributes).toEqual(high.original);

    legend.emit('indicate', { value: 60 });
    expect(low.attributes).toEqual(low.original);
    expect(sameValue.attributes).toEqual(sameValue.original);
    expect(high.attributes).toMatchObject(paint);
    legend.emit('pointerout');
    expect(high.attributes).toEqual(high.original);
    expect(legend.indicator.style.visibility).toBe('hidden');
    destroy();
  });

  it('clears stale probes and repaints handles when the selection changes', () => {
    const { legend, scene, low, high, destroy } = setupLegend();
    legend.emit('indicate', { value: 20 });
    legend.selection = [30, 80];
    scene.getElementsByClassName.mockReturnValue([high]);
    legend.emit('valuechange');
    expect(low.attributes).toEqual(low.original);
    expect(legend.indicator.style.visibility).toBe('hidden');
    expect(legend.startFill).toHaveBeenLastCalledWith('fill', 'rgb(30, 0, 0)');
    expect(legend.endFill).toHaveBeenLastCalledWith('fill', 'rgb(80, 0, 0)');

    legend.emit('indicate', { value: 20 });
    expect(legend.showIndicator).toHaveBeenCalledTimes(1);
    legend.emit('indicate', { value: 60 });
    expect(legend.showIndicator).toHaveBeenLastCalledWith(60, '60');
    expect(scene.getElementsByClassName).toHaveBeenCalledTimes(2);
    destroy();
    expect(high.attributes).toEqual(high.original);
  });

  it.each(['pointerup', 'pointercancel'])('suppresses probes during drag until %s', (release) => {
    const { legend, owner, low, high, removeDocumentListener, destroy } = setupLegend();
    legend.emit('indicate', { value: 20 });
    legend.emit('pointerdown');
    legend.emit('indicate', { value: 60 });
    expect(low.attributes).toEqual(low.original);
    expect(high.attributes).toEqual(high.original);
    expect(legend.indicator.style.visibility).toBe('hidden');
    expect(legend.showIndicator).toHaveBeenCalledTimes(1);

    owner.dispatchEvent(new Event(release));
    expect(removeDocumentListener.mock.calls.map(([type]) => type)).toEqual([
      'pointerup',
      'pointercancel',
    ]);
    legend.emit('indicate', { value: 60 });
    expect(legend.showIndicator).toHaveBeenLastCalledWith(60, '60');
    expect(high.attributes).toMatchObject(paint);
    destroy();
  });

  it('detaches a replaced legend and removes chart, legend, and document listeners on disposal', () => {
    const { chart, legend, owner, scene, low, removeDocumentListener, render, destroy } =
      setupLegend();
    const current = fakeLegend();
    scene.querySelector.mockReturnValue(current);
    render();
    expect(legend.removeEventListener.mock.calls).toEqual(legend.addEventListener.mock.calls);
    legend.emit('indicate', { value: 20 });
    expect(legend.showIndicator).not.toHaveBeenCalled();
    current.emit('indicate', { value: 20 });
    expect(low.attributes).toMatchObject(paint);
    current.emit('pointerdown');

    destroy();
    expect(chart.off.mock.calls).toEqual(chart.on.mock.calls);
    expect(chart.destroy).toHaveBeenCalledOnce();
    expect(current.removeEventListener.mock.calls).toEqual(current.addEventListener.mock.calls);
    expect(removeDocumentListener.mock.calls.map(([type]) => type)).toEqual([
      'pointerup',
      'pointercancel',
    ]);
    owner.dispatchEvent(new Event('pointercancel'));
    current.emit('indicate', { value: 20 });
    render();
    expect(removeDocumentListener).toHaveBeenCalledTimes(2);
    expect(scene.querySelector).toHaveBeenCalledTimes(2);
    expect(current.showIndicator).toHaveBeenCalledTimes(1);
    expect(low.attributes).toEqual(low.original);
  });
});
