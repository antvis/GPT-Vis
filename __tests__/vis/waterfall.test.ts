import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../src/syntax/parser';
import { Waterfall } from '../../src/vis/waterfall';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));

const options = { container: {} as HTMLElement, width: 600, height: 400 };

describe('parse - waterfall chart', () => {
  it('should parse basic waterfall chart', () => {
    const result = parse(`
vis waterfall
data
  - category 期初利润
    value 100
  - category 销售收入
    value 80
  - category 运营成本
    value -50
  - category 税费
    value -20
  - category 总计
    isTotal true
    `);

    expect(result.type).toBe('waterfall');
    expect(result.data).toEqual([
      { category: '期初利润', value: 100 },
      { category: '销售收入', value: 80 },
      { category: '运营成本', value: -50 },
      { category: '税费', value: -20 },
      { category: '总计', isTotal: true },
    ]);
  });

  it('should parse waterfall chart with title and axis titles', () => {
    const result = parse(`
vis waterfall
data
  - category 起始值
    value 120
  - category 一月
    value 20
  - category 二月
    value -30
  - category 三月
    value 15
title 利润变化
axisXTitle 月份
axisYTitle 金额（万元）
    `);

    expect(result.title).toBe('利润变化');
    expect(result.axisXTitle).toBe('月份');
    expect(result.axisYTitle).toBe('金额（万元）');
  });

  it('should parse waterfall chart with intermediate total', () => {
    const result = parse(`
vis waterfall
data
  - category 基础预算
    value 500
  - category 市场投入
    value 120
  - category 总投入
    isIntermediateTotal true
  - category 采购优化
    value -60
  - category 总利润
    isTotal true
    `);

    expect(result.data).toEqual([
      { category: '基础预算', value: 500 },
      { category: '市场投入', value: 120 },
      { category: '总投入', isIntermediateTotal: true },
      { category: '采购优化', value: -60 },
      { category: '总利润', isTotal: true },
    ]);
  });

  it('should parse waterfall chart with theme', () => {
    const result = parse(`
vis waterfall
data
  - category 起始
    value 100
  - category 增加
    value 50
theme dark
    `);

    expect(result.theme).toBe('dark');
  });
});

describe('render - waterfall theme', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });

  it('keeps decimal changes, subtotals and tooltip endpoints consistent', () => {
    Waterfall(options).render({
      data: [
        { category: 'A', value: 0.1 },
        { category: 'First', isIntermediateTotal: true },
        { category: 'B', value: 0.2 },
        { category: 'Second', isIntermediateTotal: true },
        { category: 'Total', isTotal: true },
      ],
    });
    const [mark] = chartOptions.at(-1).children;
    expect(mark.data[3]).toMatchObject({ __start__: 0.1, __end__: 0.3, __value__: 0.2 });
    expect(mark.data[4]).toMatchObject({ __end__: 0.3, __value__: 0.3 });
    expect(mark.tooltip.items[0].valueFormatter(mark.data[4].__value__)).toBe('0.3');
  });

  it('keeps waterfall signs on changes, not totals, and formats tooltip ranges separately', () => {
    const value = 71_154_055_238;
    Waterfall({ ...options, locale: 'zh-CN' }).render({
      data: [
        { category: 'A', value: 1 },
        { category: 'B', value },
        { category: 'Total', isTotal: true },
      ],
      tooltip: { format: ',.1f' },
    });
    const {
      children: [mark],
    } = chartOptions.at(-1);
    const format = mark.labels[0].formatter;
    expect(format(value, mark.data[1], 1)).toBe('+711.54亿');
    expect(format(value + 1, mark.data[2], 2)).toBe('711.54亿');
    for (const item of mark.tooltip.items) expect(item.valueFormatter(1234)).toBe('1,234.0');
  });

  it('draws a solid zero line only when the running total crosses zero', () => {
    Waterfall(options).render({
      data: [
        { category: 'Opening', value: 1000 },
        { category: 'Adjustment', value: -1001 },
      ],
    });

    const crossed = chartOptions.at(-1);
    expect(crossed.children.find(({ type }: { type: string }) => type === 'lineY')).toMatchObject({
      data: [0],
      style: { lineDash: [] },
    });
    expect(crossed.axis.y.gridFilter({ label: '0' })).toBe(false);
    Waterfall(options).render({ data: [{ category: 'Opening', value: 1000 }] });
    expect(chartOptions.at(-1).children.map(({ type }: { type: string }) => type)).not.toContain(
      'lineY',
    );
  });

  it('uses waterfall signs by default and an explicit format when supplied', () => {
    const chart = Waterfall(options);
    const data = [
      { category: 'Start', value: 28 },
      { category: 'Increase', value: 2.18 },
      { category: 'Decrease', value: -10.88 },
      { category: 'Unchanged', value: 0 },
      { category: 'Subtotal', isIntermediateTotal: true },
      { category: 'Total', isTotal: true },
    ];
    for (const format of [undefined, 'invalid format', '.2f']) {
      chart.render({ data, label: format ? { format } : undefined });
      const waterfall = chartOptions.at(-1);
      const [label] = waterfall.children[0].labels;
      expect(label.position).toBe('inside');
      expect(
        waterfall.data.map((item: { __value__: number }, index: number) =>
          label.formatter(item.__value__, item, index),
        ),
      ).toEqual(
        format === '.2f'
          ? ['28.00', '2.18', '−10.88', '0.00', '19.30', '19.30']
          : ['28', '+2.18', '−10.88', '0', '19.3', '19.3'],
      );
      expect(waterfall.axis.y.labelFormatter(2.18)).toBe('2.18');
    }
  });

  it('applies interval and link styles', () => {
    Waterfall(options).render({
      data: [
        { category: 'Start', value: 10 },
        { category: 'Growth', value: 5 },
      ],
      style: {
        axis: { labelFill: '#475569' },
        mark: {
          interval: { shape: 'hollow', lineWidth: 3 },
          link: { shape: 'smooth', stroke: '#dc2626' },
        },
      },
    });

    const waterfall = chartOptions.at(-1);

    expect(waterfall.theme.axisX).toMatchObject({ labelFill: '#475569' });

    expect(waterfall.children[0]).toMatchObject({
      type: 'interval',
      style: { lineWidth: 3, shape: 'hollow' },
    });

    expect(waterfall.children[1]).toMatchObject({
      type: 'link',
      style: { stroke: '#dc2626', shape: 'smooth' },
    });
  });
});
