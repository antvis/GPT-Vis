import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../src/syntax/parser';
import { CHART_STYLE_DEFAULTS } from '../../src/util/tokens';
import { Radar } from '../../src/vis/radar';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));

const options = { container: {} as HTMLElement, width: 600, height: 400 };

describe('parse - radar chart', () => {
  it('should parse basic radar chart', () => {
    const result = parse(`
vis radar
data
  - name 沟通能力
    value 2
  - name 协作能力
    value 3
  - name 领导能力
    value 2
  - name 学习能力
    value 5
  - name 创新能力
    value 6
  - name 技术能力
    value 9
    `);

    expect(result.type).toBe('radar');
    expect(result.data).toEqual([
      { name: '沟通能力', value: 2 },
      { name: '协作能力', value: 3 },
      { name: '领导能力', value: 2 },
      { name: '学习能力', value: 5 },
      { name: '创新能力', value: 6 },
      { name: '技术能力', value: 9 },
    ]);
  });

  it('should parse grouped radar chart', () => {
    const result = parse(`
vis radar
data
  - name 语文
    value 95
    group 一班
  - name 数学
    value 96
    group 一班
  - name 外语
    value 85
    group 一班
  - name 语文
    value 75
    group 二班
  - name 数学
    value 93
    group 二班
  - name 外语
    value 66
    group 二班
    `);

    expect(result.type).toBe('radar');
    expect(result.data).toEqual([
      { name: '语文', value: 95, group: '一班' },
      { name: '数学', value: 96, group: '一班' },
      { name: '外语', value: 85, group: '一班' },
      { name: '语文', value: 75, group: '二班' },
      { name: '数学', value: 93, group: '二班' },
      { name: '外语', value: 66, group: '二班' },
    ]);
  });

  it('should parse radar chart with align true', () => {
    const result = parse(`
vis radar
align true
data
  - name 睡眠质量
    value 80
    group 甲
  - name 运动频率
    value 30
    group 甲
  - name 睡眠质量
    value 60
    group 乙
  - name 运动频率
    value 90
    group 乙
    `);

    expect(result.type).toBe('radar');
    expect(result.align).toBe(true);
    expect(result.data).toEqual([
      { name: '睡眠质量', value: 80, group: '甲' },
      { name: '运动频率', value: 30, group: '甲' },
      { name: '睡眠质量', value: 60, group: '乙' },
      { name: '运动频率', value: 90, group: '乙' },
    ]);
  });

  it('should parse radar chart with title and theme', () => {
    const result = parse(`
vis radar
data
  - name Vitamin C
    value 7
  - name Fiber
    value 6
  - name Sugar
    value 5
title 营养成分分析
theme academy
    `);

    expect(result.title).toBe('营养成分分析');
    expect(result.theme).toBe('academy');
  });
});

describe('render - radar theme', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });
  it('matches the group on a radar polygon, not a dimension name', () => {
    const data = ['Actual', 'Plan'].flatMap((group) => [
      { name: 'Speed', value: 10, group },
      { name: 'Quality', value: 12, group },
      { name: 'Cost', value: 8, group },
    ]);
    Radar(options).render({
      data,
      style: { series: { Plan: { line: { type: 'dashed' } }, Cost: { line: { type: 'dotted' } } } },
    });
    const chart = chartOptions.at(-1);
    expect(chart.data.map(chart.style.lineDash)).toEqual([[], CHART_STYLE_DEFAULTS.lineDash]);
    expect(chart.animate).toBe(false);
    Radar(options).render({ data, style: { mark: { line: { type: 'dashed' } } } });
    expect(chartOptions.at(-1).style.lineDash).toEqual(CHART_STYLE_DEFAULTS.lineDash);
  });

  it('distinguishes missing groups from explicitly empty group names', () => {
    const data = ['A', 'B', 'C'].flatMap((name) => [
      { name, value: 3 },
      { name, value: 5, group: '' },
    ]);
    Radar(options).render({ data, style: { series: { '': { line: { type: 'dashed' } } } } });
    const chart = chartOptions.at(-1);
    expect(chart.data.map(chart.style.lineDash)).toEqual([[], CHART_STYLE_DEFAULTS.lineDash]);
  });

  it('applies line, axis and legend styles', () => {
    Radar(options).render({
      data: [
        { name: 'A', value: 1, group: 'One' },
        { name: 'B', value: 2, group: 'One' },
        { name: 'A', value: 2, group: 'Two' },
        { name: 'B', value: 3, group: 'Two' },
      ],
      style: {
        axis: { labelFill: '#475569' },
        legend: { itemLabelFill: '#334155' },
        mark: { line: { shape: 'hv', lineWidth: 5 } },
      },
    });

    expect(chartOptions.at(-1)).toMatchObject({
      style: { lineWidth: 5, shape: 'hv' },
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
});

describe('render - radar scales', () => {
  it.each([
    ['a zero dimension', [0, 60], false, [0, 1], [0, 60]],
    ['only zeros', [0, 0], false, [0, 1], [0, 1]],
    ['only zeros, aligned', [0, 0], true, [0, 1], [0, 1]],
    ['an invalid value', [NaN, 60], false, [0, 1], [0, 60]],
    ['a negative dimension', [-20, 60], false, [-20, 0], [0, 60]],
    ['a negative dimension, aligned', [-20, 60], true, [-20, 60], [-20, 60]],
  ])('covers zero and the values with %s', (_, [speed, power], align, first, second) => {
    chartOptions.length = 0;
    Radar(options).render({
      data: [
        { name: 'Speed', value: speed },
        { name: 'Power', value: power },
      ],
      align,
    });

    const { position, position1 } = chartOptions.at(-1).scale;
    expect([position.domainMin, position.domainMax]).toEqual(first);
    expect([position1.domainMin, position1.domainMax]).toEqual(second);
  });
});

describe('render - radar tooltip', () => {
  it.each([false, true])('uses polygon hit testing and raw dimensions with align=%s', (align) => {
    chartOptions.length = 0;
    const data = ['A', 'B'].flatMap((group, i) => [
      { name: 'Speed', value: 80 + i, group },
      { name: 'Strength', value: i, group },
      { name: 'Range', value: 125 + i, group },
    ]);

    Radar(options).render({ data, align });

    expect(chartOptions.at(-1)).toMatchObject({
      coordinate: { type: 'radar' },
      interaction: { tooltip: { series: false } },
      encode: { position: ['Speed', 'Strength', 'Range'], color: 'group' },
      data: [
        { group: 'A', Speed: 80, Strength: 0, Range: 125 },
        { group: 'B', Speed: 81, Strength: 1, Range: 126 },
      ],
    });
  });
});
