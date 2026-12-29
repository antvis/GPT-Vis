import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mergeAnnotations } from '../../src/annotation/merge';
import {
  getAnnotationSupport,
  prepareAnnotations,
  type RendererAnnotation,
} from '../../src/annotation/registry';
import { getAnnotationStyle } from '../../src/theme/annotation';
import { getThemeObject } from '../../src/theme/g2';

const rows = [
  { time: 1, value: 10 },
  { time: 2, value: 30 },
  { time: 3, value: 20 },
];
type Row = (typeof rows)[number];
const source = {
  chartType: 'line' as const,
  mapping: { x: 'time' as const, y: 'value' as const, data: rows },
  defaults: getAnnotationStyle(getThemeObject('line')),
};

it('keeps one component file and one export per registered annotation', async () => {
  const components = await import('../../src/annotation/components');
  const types = getAnnotationSupport()
    .map(({ type }) => type)
    .sort();
  const files = readdirSync(new URL('../../src/annotation/components/', import.meta.url), {
    encoding: 'utf8',
    recursive: true,
  })
    .filter((file) => file.endsWith('.ts') && file !== 'index.ts')
    .sort();
  expect(Object.keys(components).sort()).toEqual(types);
  expect(files).toEqual(
    types.map((type) => `${type.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}.ts`).sort(),
  );
});

describe('annotation preparation', () => {
  it('passes fixed axis highlights to range without changing the default background', () => {
    const prepared = prepareAnnotations<Row, 'g2'>(
      'g2',
      [
        { type: 'rangeX', range: [1, 2], highlight: true, label: '' },
        { type: 'rangeY', range: [10, 20], highlight: true, style: { fillOpacity: 0 } },
        { type: 'rangeX', range: [2, 3] },
        { type: 'rangeY', range: [20, 30], highlight: false },
      ],
      source,
    );
    expect(prepared.map(({ annotation }) => annotation)).toMatchObject([
      { type: 'range', data: { time: [1, 2] }, highlight: true, label: '' },
      { type: 'range', data: { value: [10, 20] }, highlight: true, style: { fillOpacity: 0 } },
      { type: 'range', data: { time: [2, 3] } },
      { type: 'range', data: { value: [20, 30] }, highlight: false },
    ]);
    expect(prepared[2].annotation).not.toHaveProperty('highlight', true);
  });

  it('formats generated measures without changing source values or user-authored labels', () => {
    const data = [{ time: 1, value: 71154055238 }];
    const prepared = prepareAnnotations<Row, 'g2'>(
      'g2',
      [
        { type: 'maxY' },
        { type: 'minY', format: '.4~s' },
        { type: 'mean', format: ',.0f' },
        { type: 'thresholdY', threshold: 0.125, format: '.1%' },
        { type: 'thresholdY', threshold: 0.125, format: '.1%', label: 'Custom 0.125' },
        { type: 'median', label: '', format: '.2f' },
      ],
      { ...source, locale: 'zh-CN', mapping: { ...source.mapping, data } },
    );
    expect(prepared.map(({ annotation }) => annotation.label)).toEqual(
      expect.arrayContaining([
        'Max Y: 711.54亿',
        'Min Y: 71.15G',
        'Mean: 71,154,055,238',
        'Threshold: 12.5%',
        'Custom 0.125',
        '',
      ]),
    );
    expect(data[0].value).toBe(71154055238);
  });

  it('keeps dates literal and applies an explicit format only to numeric bounds', () => {
    const prepared = prepareAnnotations<Row, 'g2'>(
      'g2',
      [
        { type: 'thresholdX', threshold: '2026-12-02', format: '.2f' },
        { type: 'thresholdX', threshold: 2024 },
        { type: 'rangeY', range: [0.125, 0.25], format: '.1%' },
      ],
      source,
    );
    expect(prepared.map(({ annotation }) => annotation.label)).toEqual([
      'Threshold: 2026-12-02',
      'Threshold: 2024',
      'Y range: 12.5%–25.0%',
    ]);
  });

  it('expands real semantic components and groups highlights without losing styles, labels or mark order', () => {
    const annotations: RendererAnnotation<Row, 'g2'>[] = [
      { type: 'point', data: { time: 1 }, label: 'First' },
      { type: 'point', data: { time: 2 }, label: 'Second' },
      { type: 'topN', n: 2, style: { stroke: '#f00' } },
      { type: 'path', data: { value: 15 }, label: 'Reference' },
      { type: 'minY', label: 'Lowest', style: { stroke: '#00f' } },
      { type: 'point', data: { time: 3 }, label: 'Third' },
    ];
    const prepared = prepareAnnotations<Row, 'g2'>('g2', annotations, source);
    expect(prepared.map(({ annotation }) => annotation.type)).toEqual([
      'point',
      'point',
      'highlight',
      'highlight',
      'highlight',
      'point',
      'point',
      'path',
      'point',
    ]);
    // The source-only context has no scene or createMark: preparation cannot draw.
    expect(prepared.every(({ draw }) => typeof draw === 'function')).toBe(true);
    const groups = mergeAnnotations(prepared);
    expect(groups.map(({ annotations }) => annotations.map(({ label }) => label))).toEqual([
      ['First', 'Second'],
      ['Top 1', 'Top 2', 'Lowest'],
      [undefined, undefined],
      ['Reference'],
      ['Third'],
    ]);
    const highlights = groups[1].annotations.filter(
      (annotation) => annotation.type === 'highlight',
    );
    expect(highlights.map(({ style }) => style?.stroke)).toEqual(['#f00', '#f00', '#00f']);
    expect(highlights[0].data).toEqual([rows[1]]);
    const points = groups[2].annotations.filter((annotation) => annotation.type === 'point');
    expect(points.map(({ data }) => data)).toEqual([[rows[1], rows[2]], [rows[0]]]);
    expect(points.map(({ style }) => style?.stroke)).toEqual(['#f00', '#00f']);
    expect(groups[0].annotations[0]).toBe(annotations[0]);
    expect(prepared.map(({ annotation }) => annotation)).toContain(annotations[3]);
  });

  it('rejects unsupported types before executing any prepared drawing', () => {
    const annotations = [
      { type: 'point', data: { time: 1 } },
      { type: 'unknown', data: { time: 2 } },
    ] as unknown as RendererAnnotation<Row, 'g2'>[];
    expect(() => prepareAnnotations<Row, 'g2'>('g2', annotations, source)).toThrow(
      'Unsupported line annotation type: unknown',
    );
  });

  it.each([
    { type: 'point', data: { time: 1 } },
    { type: 'maxY' },
    { type: 'thresholdHighlight', threshold: 15 },
  ] satisfies RendererAnnotation<Row, 'g2'>[])(
    'rejects %j on pie even though its renderer is G2',
    (annotation) => {
      expect(() =>
        prepareAnnotations<Row, 'g2'>('g2', [annotation], { ...source, chartType: 'pie' }),
      ).toThrow(`Unsupported pie annotation type: ${annotation.type}.`);
    },
  );

  it('rejects charts that have not integrated annotations', () => {
    expect(() =>
      prepareAnnotations<Row, 'g2'>('g2', [{ type: 'highlight', data: rows[0] }], {
        ...source,
        chartType: 'radar',
      }),
    ).toThrow('Unsupported radar annotation type: highlight.');
  });

  it('validates the whole batch before calculating semantic selections', () => {
    expect(() =>
      prepareAnnotations<Row, 'g2'>('g2', [{ type: 'topN', n: 0 }, { type: 'peak' }], {
        ...source,
        chartType: 'column',
      }),
    ).toThrow('Unsupported column annotation type: peak.');
  });
});
