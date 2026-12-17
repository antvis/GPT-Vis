import type * as Component from '@antv/component';
import type * as G2 from '@antv/g2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Area } from '../../src/vis/area';
import { Bar } from '../../src/vis/bar';
import { Column } from '../../src/vis/column';
import { DualAxes } from '../../src/vis/dual-axes';
import { Line } from '../../src/vis/line';
import { Scatter } from '../../src/vis/scatter';
import { Waterfall } from '../../src/vis/waterfall';
import { chartOptions } from '../helpers/renderers';

vi.mock('@antv/component', async (original) => ({
  ...(await original<typeof Component>()),
  measureTextWidth: (text: string) => text.length * 7,
}));

vi.mock('@antv/g2', async (importOriginal) => {
  const g2 = await importOriginal<typeof G2>();
  const { MockChart } = await import('../helpers/renderers');
  return {
    ...g2,
    Chart: class extends MockChart {
      getContext() {
        return { library: g2.stdlib() };
      }
    },
  };
});

const options = { container: {} as HTMLElement, locale: 'zh-CN' };
const value = 71_154_055_238;

describe('chart number formats', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });

  for (const create of [Bar, Column]) {
    it(`${create.name}: keeps number-like categories and raw values separate from display text`, () => {
      const data = [{ category: '00123', value }];
      const chart = create(options);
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
  }

  for (const create of [Line, Area]) {
    it(`${create.name}: formats numeric times but leaves category axes alone`, () => {
      const chart = create(options);
      chart.render({
        data: [
          { time: 2024, value },
          { time: 2025, value: 2 },
        ],
      });
      expect(chartOptions.at(-1).axis.x.labelFormatter).toBeUndefined();
      expect(chartOptions.at(-1).axis.y.labelFormatter(value)).toBe('711.54亿');
      const data = [{ time: 1234, value: 0.125 }];
      chart.render({ data, axisXFormat: ',d', axisYFormat: '.1%', tooltip: { format: '.4f' } });
      const { axis, children } = chartOptions.at(-1);
      expect(axis.x.labelFormatter(1234)).toBe('1,234');
      expect(axis.y.labelFormatter(0.125)).toBe('12.5%');
      const line = children.find(({ type }: { type: string }) => type === 'line');
      expect(line.tooltip.items[0](data[0]).value).toBe('0.1250');
      chart.render({ data: [{ time: '001234', value }], axisXFormat: ',d' });
      expect(chartOptions.at(-1).axis.x.labelFormatter).toBeUndefined();
      expect(chartOptions.at(-1).axis.y.labelFormatter(value)).toBe('711.54亿');
    });
  }

  it('uses independent scatter axes and one tooltip format for both channels', () => {
    Scatter(options).render({
      data: [{ x: 0.25, y: 20 }],
      axisXFormat: '.0%',
      axisYFormat: '+d',
      tooltip: { format: '.2f' },
    });
    const { axis, tooltip } = chartOptions.at(-1);
    expect(axis.x.labelFormatter(0.25)).toBe('25%');
    expect(axis.y.labelFormatter(20)).toBe('+20');
    expect(tooltip.items[0].valueFormatter(0.25)).toBe('0.25');
    expect(tooltip.items[1].valueFormatter(20)).toBe('20.00');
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

  it('uses percentages for Pareto unless overridden separately', () => {
    const chart = Column(options);
    const data = [
      { category: 'A', value: 0.75 },
      { category: 'B', value: 0.25 },
    ];
    const annotations = [{ type: 'pareto' as const, threshold: 0.8 }];
    chart.render({ data, annotations, label: true });
    const spec = chartOptions.at(-1);
    expect(spec.axis.y.labelFormatter(0.75)).toBe('75%');
    expect(spec.children[0].labels[0].formatter(0.75)).toBe('75%');
    expect(spec.children[0].tooltip.items[0](data[0])).toEqual({ name: '单项占比', value: '75%' });
    chart.render({
      data,
      annotations,
      axisYFormat: '.1%',
      label: { format: '.2%' },
      tooltip: { format: '.3f' },
    });
    const {
      axis,
      children: [column, line],
    } = chartOptions.at(-1);
    expect(axis.y.labelFormatter(0.75)).toBe('75.0%');
    expect(column.labels[0].formatter(0.75)).toBe('75.00%');
    expect(column.tooltip.items[0](data[0]).value).toBe('0.750');
    expect(line.tooltip.items[0]({ share: 1 }).value).toBe('1.000');
  });

  it('keeps waterfall signs on changes, not totals, and formats tooltip ranges separately', () => {
    Waterfall(options).render({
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
});
