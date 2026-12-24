import type { Chart } from '@antv/g2';
import { describe, expect, it, vi } from 'vitest';
import { createCompactTooltipPlacement, getTooltip } from '../../../src/util/component/tooltip';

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

it('pins the native tooltip to the opposite plot edge and keeps both axes clear', () => {
  const tip = { style: {}, offsetWidth: 60, offsetHeight: 24 };
  const center = [40, 43];
  const marker = { getBounds: () => ({ center }) };
  const chart = {
    getContainer: () => ({ clientWidth: 250, clientHeight: 90, querySelector: () => tip }),
    getContext: () => ({
      canvas: { getRoot: () => ({ querySelector: () => marker }) },
      views: [{ layout: { paddingLeft: 40, paddingTop: 4, innerWidth: 200, innerHeight: 80 } }],
    }),
  } as unknown as Chart;
  const placement = createCompactTooltipPlacement(chart);
  placement.position();
  expect(tip.style).toEqual({ top: '60px', left: '40px' });
  center.splice(0, 2, 240, 45);
  placement.position();
  expect(tip.style).toEqual({ top: '4px', left: '180px' });
  tip.offsetHeight = 88;
  placement.position();
  expect(tip.style).toEqual({ top: '2px', left: '174px' });
});

it('moves an oversized native tooltip outside a clipped cell and releases it on cleanup', () => {
  const tip = {
    style: { position: 'absolute' },
    offsetWidth: 80,
    offsetHeight: 88,
    clientHeight: 86,
    scrollHeight: 86,
    removeEventListener: vi.fn(),
  };
  const doc = {
    body: { appendChild: vi.fn() },
    documentElement: { clientWidth: 360, clientHeight: 640 },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  Object.assign(tip, { ownerDocument: doc });
  const host = {
    ownerDocument: doc,
    clientWidth: 220,
    clientHeight: 46,
    querySelector: () => tip,
    appendChild: vi.fn(),
    getBoundingClientRect: () => ({ top: 8, bottom: 54, left: 10 }),
  };
  const chart = {
    getContainer: () => host,
    getContext: () => ({
      canvas: {
        getRoot: () => ({ querySelector: () => ({ getBounds: () => ({ center: [80, 40] }) }) }),
      },
      views: [{ layout: { innerWidth: 220, innerHeight: 46 } }],
    }),
  } as unknown as Chart;
  const placement = createCompactTooltipPlacement(chart);
  placement.position();
  expect(doc.body.appendChild).toHaveBeenCalledWith(tip);
  expect(tip.style).toMatchObject({ position: 'fixed', top: '54px' });
  placement.restore();
  expect(host.appendChild).toHaveBeenCalledWith(tip);
  expect(doc.removeEventListener).toHaveBeenCalledWith('scroll', expect.any(Function), true);
});
