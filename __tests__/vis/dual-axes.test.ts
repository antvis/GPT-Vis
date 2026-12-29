import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../src/syntax/parser';
import { CHART_STYLE_DEFAULTS } from '../../src/util/tokens';
import { DualAxes, type DualAxesConfig } from '../../src/vis/dual-axes';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));

const options = { container: {} as HTMLElement, width: 600, height: 400 };

describe('parse - dual-axes chart', () => {
  it('should parse basic dual-axes chart with categories and series', () => {
    const result = parse(`
vis dual-axes
categories
  - 2018
  - 2019
  - 2020
  - 2021
  - 2022
title 2018-2022销售额与利润率
axisXTitle 年份
series
  - type column
    axisYTitle 销售额
  - type line
    axisYTitle 利润率
    `);

    expect(result.type).toBe('dual-axes');
    expect(result.title).toBe('2018-2022销售额与利润率');
    expect(result.axisXTitle).toBe('年份');
    // Categories parsed as numbers since they are numeric
    expect(result.categories).toEqual([2018, 2019, 2020, 2021, 2022]);
    expect(result.series).toEqual([
      { type: 'column', axisYTitle: '销售额' },
      { type: 'line', axisYTitle: '利润率' },
    ]);
  });

  it('should parse dual-axes chart with string categories', () => {
    const result = parse(`
vis dual-axes
categories
  - Q1
  - Q2
  - Q3
  - Q4
title 季度数据
    `);

    expect(result.type).toBe('dual-axes');
    expect(result.categories).toEqual(['Q1', 'Q2', 'Q3', 'Q4']);
    expect(result.title).toBe('季度数据');
  });

  it('should parse dual-axes chart with date categories', () => {
    const result = parse(`
vis dual-axes
categories
  - 20240501
  - 20240502
  - 20240503
title 五一期间景区人流量
axisXTitle 日期
series
  - type column
    axisYTitle 人数
  - type line
    axisYTitle 增长率
    `);

    // Date-like values parsed as numbers
    expect(result.categories).toEqual([20240501, 20240502, 20240503]);
    expect(result.series).toEqual([
      { type: 'column', axisYTitle: '人数' },
      { type: 'line', axisYTitle: '增长率' },
    ]);
  });

  it('should parse dual-axes chart with theme', () => {
    const result = parse(`
vis dual-axes
categories
  - Q1
  - Q2
  - Q3
theme academy
    `);

    expect(result.categories).toEqual(['Q1', 'Q2', 'Q3']);
    expect(result.theme).toBe('academy');
  });
});

describe('render - dual-axes theme', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });

  it('keeps each dual-axis format attached to its series after mark sorting', () => {
    DualAxes(options).render({
      categories: ['A'],
      series: [
        { type: 'line', data: [0.125], axisYFormat: '.1%' },
        { type: 'column', data: [1234], axisYFormat: ',d' },
      ],
      tooltip: { format: '.3f' },
    });
    const {
      children: [column, line],
      data,
    } = chartOptions.at(-1);
    expect(column.axis.y.labelFormatter(1234)).toBe('1,234');
    expect(line.axis.y.labelFormatter(0.125)).toBe('12.5%');
    expect(column.tooltip.items[0](data[0]).value).toBe('1234.000');
    expect(line.tooltip.items[0](data[0]).value).toBe('0.125');
  });

  it('matches legend names and markers by field after sorting the marks', () => {
    DualAxes(options).render({
      categories: ['Jan'],
      series: [
        { type: 'line', data: [0.2], axisYTitle: 'Rate' },
        { type: 'column', data: [10], axisYTitle: 'Revenue' },
      ],
    });
    const {
      legend,
      children: [column, line],
    } = chartOptions.at(-1);
    const { labelFormatter, itemMarker } = legend.color;
    expect(labelFormatter(line.encode.y)).toBe('Rate');
    expect(itemMarker(line.encode.y)).toBe('smooth');
    expect(labelFormatter(column.encode.y)).toBe('Revenue');
    expect(itemMarker(column.encode.y)).toBe('rect');
    expect(labelFormatter('unknown')).toBe('unknown');
  });

  const config: DualAxesConfig = {
    categories: ['Jan', 'Feb'],
    series: [
      { type: 'line', data: [1, 2], axisYTitle: 'Rate' },
      { type: 'column', data: [20, 30] },
      { type: 'line', data: [3, 4], axisYTitle: 'Target' },
    ],
  };
  it.each(['solid', 'dashed', 'dotted'] as const)('applies %s only to lines', (type) => {
    DualAxes(options).render({ ...config, style: { startAtZero: true, mark: { line: { type } } } });
    const [column, ...lines] = chartOptions.at(-1).children;
    expect(column.style).not.toHaveProperty('lineDash');
    expect(column.animate.enter.type).toBe('growInY');
    expect(column.scale.y.zero).toBe(true);
    expect(lines).toHaveLength(2);
    for (const line of lines) {
      expect(line.style.lineDash).toEqual(
        { solid: [], dashed: CHART_STYLE_DEFAULTS.lineDash, dotted: [1, 5.5] }[type],
      );
      expect(line.animate.enter.type).toBe(type === 'solid' ? 'pathIn' : 'fadeIn');
    }
  });

  it('does not interpret axis titles as group names in JSON', () => {
    DualAxes(options).render({
      ...config,
      // @ts-expect-error Dual axes do not expose named line overrides.
      style: { series: { Rate: { line: { type: 'dashed' } } } },
    });
    const [, line] = chartOptions.at(-1).children;
    expect(line.style).not.toHaveProperty('lineDash');
    expect(line.animate.enter.type).toBe('pathIn');
  });

  it('maps dual-axis component styles and both mark families', () => {
    DualAxes(options).render({
      categories: ['Jan', 'Feb'],
      series: [
        { type: 'column', data: [10, 12], axisYTitle: 'Revenue' },
        { type: 'line', data: [0.2, 0.3], axisYTitle: 'Rate' },
      ],
      style: {
        axis: { labelFill: '#475569' },
        legend: { itemLabelFill: '#334155' },
        mark: {
          interval: { shape: 'hollow', lineWidth: 4 },
          line: { shape: 'hv', lineWidth: 5 },
        },
      },
    });

    const chart = chartOptions.at(-1);
    expect(chart.theme.axisX).toMatchObject({ labelFill: '#475569' });
    expect(chart.theme.legendCategory).toMatchObject({ itemLabelFill: '#334155' });
    expect(chart.children[0]).toMatchObject({
      type: 'interval',
      style: { lineWidth: 4, shape: 'hollow' },
      axis: { y: { labelFill: '#475569' } },
    });
    expect(chart.children[1]).toMatchObject({
      type: 'line',
      style: { lineWidth: 5, shape: 'hv' },
      axis: { y: { labelFill: '#475569' } },
    });
  });
});
