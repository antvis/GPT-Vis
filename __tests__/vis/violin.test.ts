import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../src/syntax/parser';
import { Violin } from '../../src/vis/violin';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));

const options = { container: {} as HTMLElement, width: 600, height: 400 };

describe('parse - violin chart', () => {
  it('should parse basic violin chart', () => {
    const result = parse(`
vis violin
data
  - category 班级A
    value 15
  - category 班级A
    value 18
  - category 班级A
    value 22
  - category 班级A
    value 27
  - category 班级A
    value 35
  - category 班级B
    value 10
  - category 班级B
    value 14
  - category 班级B
    value 19
  - category 班级B
    value 23
  - category 班级B
    value 30
title 成绩分布
    `);

    expect(result.type).toBe('violin');
    expect(result.title).toBe('成绩分布');
    expect(result.data).toEqual([
      { category: '班级A', value: 15 },
      { category: '班级A', value: 18 },
      { category: '班级A', value: 22 },
      { category: '班级A', value: 27 },
      { category: '班级A', value: 35 },
      { category: '班级B', value: 10 },
      { category: '班级B', value: 14 },
      { category: '班级B', value: 19 },
      { category: '班级B', value: 23 },
      { category: '班级B', value: 30 },
    ]);
  });

  it('should parse violin chart with theme', () => {
    const result = parse(`
vis violin
data
  - category 实验组1
    value 12
  - category 实验组1
    value 15
  - category 实验组1
    value 20
  - category 实验组2
    value 18
  - category 实验组2
    value 22
  - category 实验组2
    value 28
title 实验数据分布
theme dark
    `);

    expect(result.type).toBe('violin');
    expect(result.theme).toBe('dark');
    expect(result.title).toBe('实验数据分布');
  });

  it('should parse violin chart with group field', () => {
    const result = parse(`
vis violin
data
  - group I.setosa
    category PetalWidth
    value 0.2
  - group I.setosa
    category PetalLength
    value 1.4
  - group I.versicolor
    category PetalWidth
    value 1.4
  - group I.versicolor
    category PetalLength
    value 4.7
title 鸢尾花特征分布
    `);

    expect(result.type).toBe('violin');
    expect(result.data).toEqual([
      { group: 'I.setosa', category: 'PetalWidth', value: 0.2 },
      { group: 'I.setosa', category: 'PetalLength', value: 1.4 },
      { group: 'I.versicolor', category: 'PetalWidth', value: 1.4 },
      { group: 'I.versicolor', category: 'PetalLength', value: 4.7 },
    ]);
  });
});

describe('render - violin theme', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });
  it('applies density and box styles without an outlier mark', () => {
    Violin(options).render({
      data: [
        { category: 'A', value: 1, group: 'One' },
        { category: 'A', value: 2, group: 'One' },
      ],
      style: {
        axis: { labelFill: '#475569' },
        legend: { itemLabelFill: '#334155' },
        mark: {
          density: { fillOpacity: 0.4 },
          box: { lineWidth: 3 },
        },
      },
    });

    const violin = chartOptions.at(-1);

    expect(violin.theme.axisX).toMatchObject({ labelFill: '#475569' });

    expect(violin.legend.color).toMatchObject({ position: 'top' });
    expect(violin.theme.legendCategory).toMatchObject({ itemLabelFill: '#334155' });

    expect(violin.children[0]).toMatchObject({
      type: 'density',
      style: { fillOpacity: 0.4 },
    });

    expect(violin.children).toHaveLength(2);
    expect(violin.children[1]).toMatchObject({
      type: 'box',
      style: { lineWidth: 3, shape: 'violin' },
    });
  });
});

describe('render - violin tooltip', () => {
  it.each([false, true])(
    'shares five raw sample statistics across both marks (grouped=%s)',
    (grouped) => {
      chartOptions.length = 0;
      const data = [
        ...[8, 0, 4, 2].map((value) => ({
          category: 'A-B',
          value,
          ...(grouped && { group: 'C' }),
        })),
        ...[28, 20, 24, 22].map((value) => ({
          category: 'A',
          value,
          ...(grouped && { group: 'B-C' }),
        })),
      ];

      Violin(options).render({ data });

      const {
        data: samples,
        children: [density, box],
      } = chartOptions.at(-1);
      expect(density.tooltip).toBe(box.tooltip);
      expect(box.tooltip.items.map(({ field }: { field: string }) => field)).toEqual([
        'min',
        'q1',
        'q2',
        'q3',
        'max',
      ]);
      expect(box.tooltip.items[0].valueFormatter(12345.6789)).toBe('12,345.6789');
      expect(box.encode).toMatchObject({ y: 'min', y1: 'q1', y2: 'q2', y3: 'q3', y4: 'max' });
      expect(box.data).toMatchObject([
        { category: 'A-B', min: 0, q1: 1.5, q2: 3, q3: 5, max: 8 },
        { category: 'A', min: 20, q1: 21.5, q2: 23, q3: 25, max: 28 },
      ]);

      const [kde, enrich] = density.data.transform;
      expect(kde.groupBy).toEqual(['distributionKey']);
      expect(
        new Set(samples.map((sample: { distributionKey: string }) => sample.distributionKey)).size,
      ).toBe(2);

      for (const [index, sample] of [samples[0], samples[4]].entries()) {
        const densityDatum = enrich.callback({ ...sample, y: [-10, -20], size: [0.5, 1] });
        expect(densityDatum).toMatchObject(box.data[index]);
        expect(density.tooltip.title(densityDatum)).toBe(
          grouped ? `${sample.category} / ${sample.group}` : sample.category,
        );
      }
    },
  );
});
