import { describe, expect, it } from 'vitest';
import { getChartAnimation, getChartTitle, getLabels, getLegend, getMini } from '../../src/util';

describe('getMini', () => {
  it.each([undefined, false])('preserves regular layout when mini is %s', (config) => {
    const mini = getMini(config);
    const regular = { title: 'Sales', legend: true, axis: { y: {} }, margin: 16 };
    expect(mini.enabled).toBe(false);
    expect({ ...regular, ...mini.layout('Sales') }).toEqual(regular);
  });

  it('reserves top space only for a title', () => {
    const mini = getMini(true);
    expect(mini.layout()).toEqual({ margin: 0, animate: false });
    expect(mini.layout('Sales')).toMatchObject({ paddingTop: 'auto' });
  });

  it('suppresses animation, bar labels and legends in mini charts', () => {
    const mini = getMini(true);
    expect(getChartTitle('Sales', '2026')).toEqual({ title: 'Sales', subtitle: '2026' });
    expect(getChartAnimation(false, 'pathIn', mini)).toBe(false);
    const options = { type: 'bullet', mini, transposed: true } as const;
    expect(getLabels({}, options)).toEqual([]);
    expect(getLabels({}, { ...options, label: true })).toEqual([]);
    expect(getLabels({}, { ...options, label: { format: '.1%' } })).toEqual([]);
    expect(getLegend({ visible: true, mini })).toBe(false);
  });
});
