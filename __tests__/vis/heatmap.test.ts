import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HeatmapConfig, HeatmapDataItem } from '../../src';
import { GPTVis, Heatmap, parse } from '../../src';
import { layoutHeatmapLabels } from '../../src/annotation/label';
import type { LabelElement } from '../../src/annotation/runtime/g2';
import { sampleValue } from '../../src/vis/heatmap/interaction';
import { chartOptions, createContainer, MockChart } from '../helpers/renderers';

vi.mock('@antv/component', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  measureTextWidth: (text: string) => text.length * 7.2,
}));
vi.mock('@antv/g2', async () => {
  const { MockChart } = await import('../helpers/renderers');
  return {
    Chart: class extends MockChart {
      getContext() {
        return { library: {} };
      }
    },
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
    expect(spec.tooltip.items[0].valueFormatter(12345.6789)).toBe('12345.6789');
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

  it('samples only nearby values within the current legend selection', () => {
    const values = [-2, 0, 0.125, 0.25, 2];
    expect(sampleValue(values, 0.1875, [0, 2], 0.125)).toBe(0.125);
    expect(sampleValue(values, 0.1875, [0.15, 2], 0.125)).toBe(0.25);
    expect(sampleValue(values, 0, [-2, 2], 0.125)).toBe(0);
    expect(sampleValue(values, 1, [0, 2], 0.125)).toBeUndefined();
    expect(sampleValue(values, 0.19, [0.2, 2], 0.125)).toBeUndefined();
  });
});
