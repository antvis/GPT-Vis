import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../src/syntax/parser';
import { Column } from '../../src/vis/column';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));

const options = { container: {} as HTMLElement, width: 600, height: 400 };

describe('parse - column chart', () => {
  it('should parse basic column chart', () => {
    const result = parse(`
vis column
data
  - category 2015年
    value 80
  - category 2016年
    value 140
  - category 2017年
    value 220
title 海底捞公司外卖收入
axisXTitle 年份
axisYTitle 金额（百万元）
    `);

    expect(result).toEqual({
      type: 'column',
      data: [
        { category: '2015年', value: 80 },
        { category: '2016年', value: 140 },
        { category: '2017年', value: 220 },
      ],
      title: '海底捞公司外卖收入',
      axisXTitle: '年份',
      axisYTitle: '金额（百万元）',
    });
  });

  it('should parse grouped column chart', () => {
    const result = parse(`
vis column
data
  - category 北京
    value 825.6
    group 油车
  - category 北京
    value 60.2
    group 新能源汽车
group true
title 油车与新能源汽车售卖量
    `);

    expect(result.group).toBe(true);
    expect(result.data).toEqual([
      { category: '北京', value: 825.6, group: '油车' },
      { category: '北京', value: 60.2, group: '新能源汽车' },
    ]);
  });

  it('should parse stacked column chart', () => {
    const result = parse(`
vis column
data
  - category 北京
    value 825.6
    group 油车
  - category 北京
    value 60.2
    group 新能源汽车
stack true
    `);

    expect(result.stack).toBe(true);
  });
});

describe('render - column theme', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });

  it('keeps number-like categories and raw values separate from display text', () => {
    const value = 71_154_055_238;
    const data = [{ category: '00123', value }];
    const chart = Column({ ...options, locale: 'zh-CN' });
    chart.render({ data });
    const spec = chartOptions.at(-1);
    expect(spec.axis.x.labelFormatter).toBeUndefined();
    expect(spec.axis.y.labelFormatter(value)).toBe('711.54亿');
    expect(spec.labels[0].formatter(value)).toBe('711.54亿');
    expect(spec.tooltip.items[0](data[0])).toEqual({ name: '00123', value: '71,154,055,238' });
    expect(spec.data[0].value).toBe(value);
    chart.render({
      data,
      axisYFormat: '.0f',
      label: { format: '.1f' },
      tooltip: { format: ',.2f' },
    });
    const next = chartOptions.at(-1);
    expect(next.axis.y.labelFormatter(value)).toBe('71154055238');
    expect(next.labels[0].formatter(value)).toBe('71154055238.0');
    expect(next.tooltip.items[0](data[0]).value).toBe('71,154,055,238.00');
  });

  it('applies interval, axis, legend and label styles', () => {
    Column(options).render({
      data: [
        { category: 'A', value: 10, group: 'One' },
        { category: 'B', value: 12, group: 'Two' },
      ],
      style: {
        axis: { labelFill: '#475569' },
        legend: { itemLabelFill: '#334155' },
        label: { fontSize: 16 },
        mark: { interval: { shape: 'hollow', lineWidth: 4 } },
      },
    });

    expect(chartOptions.at(-1)).toMatchObject({
      labels: [expect.objectContaining({ fontSize: 16 })],
      style: { lineWidth: 4, shape: 'hollow' },
      theme: {
        axis: {
          labelFill: '#475569',
        },
        legendCategory: {
          itemLabelFill: '#334155',
        },
      },
    });
  });

  it('keeps value labels enabled by default', () => {
    Column(options).render({ data: [{ category: 'A', value: 120 }] });

    expect(chartOptions.at(-1)).toMatchObject({
      animate: false,
      labels: [{ text: 'value' }],
    });
  });

  it('lets chart config disable labels even with label styles', () => {
    Column(options).render({
      data: [{ category: 'A', value: 120 }],
      label: false,
      style: { label: { fill: '#b42318' } },
    });

    expect(chartOptions.at(-1).labels).toEqual([]);
  });

  it('formats value labels without changing the axis format', () => {
    Column(options).render({ data: [{ category: 'A', value: 1234 }], label: { format: ',.2f' } });
    const { labels, axis } = chartOptions.at(-1);
    expect(labels[0].formatter(1234)).toBe('1,234.00');
    expect(axis.y.labelFormatter(1234)).toBe('1.23K');
  });

  it('draws a solid zero baseline for mixed signs even when labels are disabled', () => {
    Column(options).render({
      data: [
        { category: 'Sales', value: 60 },
        { category: 'Refunds', value: -15 },
      ],
      label: false,
    });

    const { axis, children } = chartOptions.at(-1);
    expect(children).toMatchObject([
      { type: 'interval', labels: [] },
      { type: 'lineY', data: [0], style: { lineDash: [] } },
    ]);
    const ticks = [{ label: '−20' }, { label: '0' }, { label: '20' }];
    expect(ticks.filter(axis.y.gridFilter)).toEqual([{ label: '20' }]);
  });

  it('keeps a mark background in the native theme', () => {
    const chart = Column({ container: {} as HTMLElement, width: 600, height: 400 });

    chart.render({
      data: [{ category: 'Jan', value: 28 }],
      theme: {
        id: 'background',
        label: 'Background',
        style: { backgroundColor: '#fff4df' },
      },
    });

    expect(chartOptions.at(-1)).toMatchObject({
      type: 'interval',
      theme: {
        view: { viewFill: '#fff4df' },
      },
    });
  });
});
