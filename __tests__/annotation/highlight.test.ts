import { stdlib, type Chart, type MarkComponent } from '@antv/g2';
import { describe, expect, it, vi } from 'vitest';
import { bindAnnotations } from '../../src/annotation';
import type { RendererAnnotation } from '../../src/annotation/registry';
import { getThemeObject } from '../../src/theme/g2';
import type { ChartType } from '../../src/types';

type Row = { category: string; value: number; group?: string };
type Mark = NonNullable<Parameters<MarkComponent>[0]>;
const data: Row[] = [
  { category: 'A', value: 12, group: 'North' },
  { category: 'B', value: 24, group: 'North' },
  { category: 'A', value: 18, group: 'South' },
];
const chartTypes = { interval: 'column', point: 'scatter', line: 'line', area: 'area' } as const;

function bind(
  annotations: RendererAnnotation<Row, 'g2'>[],
  type: keyof typeof chartTypes = 'interval',
  theme = getThemeObject('column'),
  chartType: ChartType = chartTypes[type],
) {
  let options: Mark = {
    type,
    data,
    encode: { x: 'category', y: 'value', color: 'group' },
    style: {
      opacity: 0.8,
      lineWidth: 1.5,
      fill: (row: Row) => (row.group === 'North' ? '#123456' : '#abcdef'),
    },
  };
  const chart = {
    map: (transform: (options: Mark) => Mark) => (options = transform(options)),
    getContext: () => ({ library: stdlib() }),
    options: (value?: Mark) => {
      if (value) options = value;
      return options;
    },
    on: vi.fn(),
    off: vi.fn(),
  } as unknown as Chart;
  const cleanup = bindAnnotations({
    renderer: 'g2',
    chartType,
    chart,
    annotations,
    mapping: { x: 'category', y: 'value', series: 'group', data, interval: true },
    themeObject: theme,
  });
  return { base: (options.children as Mark[])[0], options, cleanup };
}

function markedRows(options: Mark): Row[] {
  return (options.children as Mark[])
    .slice(1)
    .flatMap((mark) => (mark.encode?.size === undefined ? [] : (mark.data as Row[])));
}

describe('persistent highlights on chart elements', () => {
  it.each(['bar', 'column', 'scatter', 'pie'] as const)(
    'preserves native element paint for %s highlights',
    (chartType) => {
      const type = chartType === 'scatter' ? 'point' : 'interval';
      const theme = getThemeObject(chartType);
      const { base } = bind(
        [{ type: 'highlight', data: { category: 'B' } }],
        type,
        theme,
        chartType,
      );
      expect(base.style!.opacity(data[0])).toBeCloseTo(0.128);
      expect(base.style!.opacity(data[1])).toBe(0.8);
      expect(base.style!.lineWidth).toBe(1.5);
      expect(base.style!.fill(data[1])).toBe('#123456');
      expect(base.style!.stroke).toBeUndefined();
    },
  );

  it('unions nonconsecutive highlights and dims only unselected elements without replacing their colors', () => {
    const before = structuredClone(data);
    const { base, options } = bind([
      {
        type: 'highlight',
        data: [{ category: 'B' }, { category: 'missing' }],
        style: { dimOpacity: 0.4 },
      },
      { type: 'path', data: { value: 20 } },
      { type: 'highlight', data: { group: 'Missing' }, style: { dimOpacity: 0 } },
      { type: 'highlight', data: { group: 'South' }, style: { dimOpacity: 0.2 } },
    ]);
    expect(options.children as Mark[]).toHaveLength(2);
    expect(data.map((row) => base.style!.opacity(row))).toEqual([expect.closeTo(0.16), 0.8, 0.8]);
    expect(base.style!.lineWidth).toBe(1.5);
    expect(data.map((row) => base.style!.fill(row))).toEqual(['#123456', '#123456', '#abcdef']);
    expect(base.style!.stroke).toBeUndefined();
    expect(data).toEqual(before);
  });

  it('retains an area fill border instead of introducing a closed outline for highlights', () => {
    const { base } = bind(
      [{ type: 'highlight', data: { group: 'North' }, style: { stroke: '#f00', lineWidth: 8 } }],
      'area',
    );
    expect(base.style!.stroke).toBeUndefined();
    expect(base.style!.lineWidth).toBe(1.5);
    expect(base.style!.opacity(data[2])).toBe(0.128);
  });

  it('leaves lines unchanged for observation highlights and keeps complete series emphasis', () => {
    const { base } = bind([{ type: 'highlight', data: { category: 'B' } }], 'line');
    expect(base.style!.lineWidth).toBe(1.5);
    expect(base.style!.opacity).toBe(0.8);
    const full = bind([{ type: 'highlight', data: { group: 'North' } }], 'line').base;
    expect(full.style!.lineWidth).toBe(1.5);
    expect(full.style!.stroke).toBeUndefined();
    expect(full.style!.opacity([data[0], data[1]])).toBe(0.8);
    expect(full.style!.opacity([data[2]])).toBe(0.128);
  });

  it('keeps a styled last point independent of whole-series emphasis, even for a one-row series', () => {
    const annotations: RendererAnnotation<Row, 'g2'>[] = [
      { type: 'group', data: { group: 'North' }, style: { dimOpacity: 0.3, lineWidth: 6 } },
      {
        type: 'last',
        data: { group: 'South' },
        style: { dimOpacity: 0.05, stroke: '#f00', lineWidth: 4 },
      },
    ];
    const { base, options } = bind(annotations, 'line');
    expect(base.style!.opacity(data.slice(0, 2))).toBe(0.8);
    expect(base.style!.opacity(data.slice(2))).toBe(0.24);
    expect(base.style!.lineWidth(data.slice(0, 2))).toBe(6);
    expect(base.style!.lineWidth(data.slice(2))).toBe(1.5);
    expect(base.style!.stroke).toBeUndefined();
    const [selected, last, marker] = (options.children as Mark[]).slice(1);
    expect(selected.labels![0].text()).toBe('North');
    expect(last.labels![0].text()).toBe('Last: 18');
    expect(marker.data).toEqual([data[2]]);
    expect(marker.style).toMatchObject({ stroke: '#f00', lineWidth: 4 });
  });

  it('does not let a partial highlight affect an unselected line alongside a whole series', () => {
    const { base, options } = bind(
      [
        { type: 'highlight', data: { group: 'South' }, style: { dimOpacity: 0.3 } },
        { type: 'highlight', data: { category: 'B' }, style: { dimOpacity: 0.05 } },
      ],
      'line',
    );
    expect(base.style!.opacity(data.slice(0, 2))).toBe(0.24);
    expect(base.style!.opacity(data.slice(2))).toBe(0.8);
    expect((options.children as Mark[])[1].data).toEqual([data[1]]);
  });

  it('keeps separately selected observations as points even when they cover every series', () => {
    const { base, options } = bind(
      [
        { type: 'highlight', data: { category: 'A' } },
        { type: 'highlight', data: { category: 'B' } },
      ],
      'line',
    );
    expect(base.style!.lineWidth).toBe(1.5);
    expect(base.style!.opacity).toBe(0.8);
    expect((options.children as Mark[]).slice(1).flatMap((mark) => mark.data)).toEqual([
      data[0],
      data[2],
      data[1],
    ]);
  });

  it('keeps point settings independent of a group selection on the same line', () => {
    const { base, options } = bind(
      [
        {
          type: 'group',
          data: { group: 'North' },
          label: '',
          style: { dimOpacity: 0.3, lineWidth: 6 },
        },
        {
          type: 'highlight',
          data: { group: 'North', category: 'B' },
          style: { dimOpacity: 0.05, stroke: '#f00', lineWidth: 4 },
        },
      ],
      'line',
    );
    expect(base.style!.opacity(data.slice(2))).toBe(0.24);
    expect(base.style!.lineWidth(data.slice(0, 2))).toBe(6);
    expect(base.style!.stroke).toBeUndefined();
    const [, marker] = options.children as Mark[];
    expect(marker.data).toEqual([data[1]]);
    expect(marker.style).toMatchObject({ stroke: '#f00', lineWidth: 4 });
  });

  it('splits series and point selectors in the same highlight without splitting its label', () => {
    const { base, options } = bind(
      [{ type: 'highlight', data: [{ group: 'South' }, { category: 'B' }], label: 'Focus' }],
      'line',
    );
    expect(base.style!.opacity(data.slice(0, 2))).toBe(0.128);
    expect(base.style!.opacity(data.slice(2))).toBe(0.8);
    const [, label, marker] = options.children as Mark[];
    expect(label.labels![0].text()).toBe('Focus');
    expect(marker.data).toEqual([data[1]]);
  });

  it('does not promote computed observation highlights even when all points are selected', () => {
    const { base, options } = bind([{ type: 'topN', n: 3, label: '' }], 'line');
    expect(base.style!.opacity).toBe(0.8);
    expect((options.children as Mark[]).slice(1).flatMap((mark) => mark.data)).toEqual([
      data[1],
      data[2],
      data[0],
    ]);
  });

  it.each(['line', 'area', 'point'] as const)(
    'keeps full-coverage range selections as points (%s)',
    (type) => {
      for (const annotation of [
        { type: 'rangeInside', range: [0, 30] },
        { type: 'rangeOutside', range: [30, 40] },
        { type: 'topN', n: data.length },
        { type: 'bottomN', n: data.length },
      ] satisfies RendererAnnotation<Row, 'g2'>[]) {
        expect(markedRows(bind([annotation], type).options)).toHaveLength(data.length);
      }
    },
  );

  it.each(['line', 'area', 'point'] as const)(
    'keeps group emphasis separate from point selections (%s)',
    (type) => {
      const group = { type: 'group', data: { group: 'North' } } as const;
      expect(markedRows(bind([group], type).options)).toEqual([]);
      expect(
        markedRows(
          bind([group, { type: 'maxY' }, { type: 'last', data: { group: 'North' } }], type).options,
        ),
      ).toEqual([data[1]]);
    },
  );

  it('retains whole-series contribution and marks separately selected observations', () => {
    const series = { type: 'contribution', data: { group: 'North' } } as const;
    const { options } = bind([series], 'line');
    expect(markedRows(options)).toEqual([]);
    expect((options.children as Mark[])[1].labels![0].text()).toMatch(/^Selected 2 items/);

    const mixed = bind(
      [
        {
          ...series,
          data: [series.data, { category: 'B' }],
          style: { lineWidth: 5 },
        },
      ],
      'line',
    );
    expect(markedRows(mixed.options)).toEqual([data[1]]);
    expect(mixed.base.style!.lineWidth(data.slice(0, 2))).toBe(5);
  });

  it('supports theme defaults, explicit style overrides and disabling dimming', () => {
    for (const name of ['default', 'dark', 'academy'] as const) {
      const theme = getThemeObject('column', name, { palette: ['#a12345', '#b23456'] });
      const { base } = bind(
        [
          {
            type: 'highlight',
            data: { category: 'B' },
            style: { dimOpacity: 1, fill: '#f00', stroke: '#a12345', lineWidth: 6 },
          },
        ],
        'interval',
        theme,
      );
      expect(base.style!.stroke(data[1])).toBe('#a12345');
      expect(base.style!.fill(data[1])).toBe('#f00');
      expect(base.style!.fill(data[0])).toBe('#123456');
      expect(base.style!.lineWidth(data[1])).toBe(6);
      expect(base.style!.opacity(data[0])).toBe(0.8);
    }
  });

  it('keeps original labels and creates a single explanation for a multirow selection', () => {
    const { base, options } = bind([
      { type: 'highlight', data: { group: 'North' }, label: 'Focus' },
    ]);
    expect(base.labels).toBeUndefined();
    const explanation = (options.children as Mark[])[1];
    expect(explanation.data).toEqual([data[0]]);
    expect(explanation.labels![0].text()).toBe('Focus');
    expect(explanation.labels![0].annotationLabel).toBe('highlight');
  });

  it.each(['line', 'interval'] as const)(
    'ignores unmatched %s targets without changing matching highlights or their dimming',
    (type) => {
      const { base, options } = bind(
        [
          {
            type: 'highlight',
            data: [{ group: 'Missing' }, { group: 'North' }],
            label: 'Focus',
            style: { dimOpacity: 0.5 },
          },
          {
            type: 'highlight',
            data: { group: 'Missing' },
            label: 'Omit',
            style: { dimOpacity: 0 },
          },
        ],
        type,
      );
      expect(data.map((row) => base.style!.opacity(row))).toEqual([0.8, 0.8, 0.4]);
      expect(options.children).toHaveLength(2);
    },
  );

  it.each(['line', 'interval', 'pie'] as const)(
    'leaves %s unchanged when every highlight target misses',
    (type) => {
      const { base, options } = bind(
        [
          {
            type: 'highlight',
            data: { group: 'Missing' },
            label: 'Omit',
            style: { dimOpacity: 0 },
          },
        ],
        type === 'pie' ? 'interval' : type,
        undefined,
        type === 'pie' ? 'pie' : chartTypes[type],
      );
      expect(base.style!.opacity).toBe(0.8);
      expect(options.children).toHaveLength(1);
    },
  );

  it.each([
    [{}, 'nonempty original-field selector'],
    [[], 'needs target data'],
    [{ missing: 'X' }, 'unknown field'],
  ])('rejects invalid targets before changing chart options: %j', (target, message) => {
    expect(() => bind([{ type: 'highlight', data: target as Row }])).toThrow(message);
  });

  it.each([-1, 2, NaN])('rejects invalid dim opacity %s', (dimOpacity) => {
    expect(() =>
      bind([{ type: 'highlight', data: { category: 'A' }, style: { dimOpacity } }]),
    ).toThrow('dimOpacity');
  });
});
