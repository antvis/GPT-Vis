import { describe, expect, it } from 'vitest';
import { getTooltip } from '../../../src/util/component/tooltip';

describe('getTooltip', () => {
  it.each([
    ['zh-CN', '数值', '起始', '结束', '频数'],
    ['en-US', 'Value', 'Start', 'End', 'Frequency'],
  ])('localizes native field and channel names for %s', (locale, value, start, end, count) => {
    const options = { locale, tooltip: { format: '.2f' } };
    const waterfall = getTooltip({ type: 'waterfall', ...options });
    const heatmap = getTooltip({ type: 'heatmap', ...options });
    const histogram = getTooltip({ type: 'histogram', ...options, zero: true });
    expect(waterfall.items.map((item) => item.name)).toEqual([value, start, end]);
    expect(heatmap.items[0]).toMatchObject({ field: 'value', name: value });
    expect(histogram.items[0]).toMatchObject({ channel: 'y', name: count });
    for (const item of [...waterfall.items, ...heatmap.items, ...histogram.items]) {
      expect(item.valueFormatter(3)).toBe('3.00');
    }
  });

  it('keeps category and time names intact while formatting only the measure', () => {
    const row = { category: '001', group: 'Sales', time: 2024, value: 12345.6789 };
    const column = getTooltip({ type: 'column', grouped: false });
    const line = getTooltip({ type: 'line', grouped: false });
    const area = getTooltip({ type: 'area', grouped: true, axisYTitle: 'Total' });
    const bar = getTooltip({ type: 'bar', grouped: false, axisYTitle: 'Total' });
    expect(column.items[0](row)).toEqual({ name: '001', value: '12,345.6789' });
    expect(line.items[0](row).name).toBe(2024);
    expect(area.items[0](row).name).toBe('Sales');
    expect(bar.items[0](row).name).toBe('Total');
  });

  it('formats callbacks and native items consistently without modifying source rows', () => {
    const row = { name: 'A', value: 0.125, color: 'red' };
    const tooltip = getTooltip({
      tooltip: { format: '.1%' },
      items: [(d: typeof row) => d, { field: 'value' }, { channel: 'y', name: 'Rate' }],
    });
    for (const item of tooltip.items) {
      if (typeof item === 'function') expect(item(row)).toEqual({ ...row, value: '12.5%' });
      else expect(item.valueFormatter(row.value)).toBe('12.5%');
    }
    expect(row.value).toBe(0.125);
  });

  it('leaves preformatted text alone and distinguishes missing values from zero', () => {
    const tooltip = getTooltip({ type: 'line', grouped: false, tooltip: { format: '.2f' } });
    const valueOf = (value: unknown) => tooltip.items[0]({ value }).value;
    expect(valueOf('001')).toBe('001');
    expect(valueOf('12.5%')).toBe('12.5%');
    expect(valueOf(0)).toBe('0.00');
    expect(valueOf(null)).toBe('\u2014');
    expect(valueOf(NaN)).toBe('\u2014');
  });

  it('applies the same override to the box summary and outliers', () => {
    const { boxItems, pointItems } = getTooltip({ type: 'boxplot', tooltip: { format: ',.2f' } });
    expect(boxItems[2].channel).toBe('y2');
    for (const item of [...boxItems, ...pointItems])
      expect(item.valueFormatter(1234)).toBe('1,234.00');
  });
});
