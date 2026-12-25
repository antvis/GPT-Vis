import { describe, expect, it } from 'vitest';
import { getChartAnimation, getChartTitle, getCompact, getLabels, getLegend } from '../../src/util';

describe('getCompact', () => {
  it.each([undefined, false])('preserves regular layout when compact is %s', (config) => {
    const compact = getCompact(config);
    const regular = { title: 'Sales', legend: true, axis: { y: {} }, margin: 16 };
    expect(compact.enabled).toBe(false);
    expect({ ...regular, ...compact.layout('Sales', true) }).toEqual(regular);
  });

  it('reserves top space only for a title or visible legend', () => {
    const compact = getCompact(true);
    expect(compact.layout()).toEqual({ margin: 0, animate: false });
    expect(compact.layout('Sales')).toMatchObject({ paddingTop: 'auto' });
    expect(compact.layout(undefined, true)).toMatchObject({ paddingTop: 'auto' });
  });

  it('applies compact defaults without overriding explicit label and legend options', () => {
    const compact = getCompact(true);
    expect(getChartTitle('Sales', '2026')).toEqual({ title: 'Sales', subtitle: '2026' });
    expect(getChartAnimation(false, 'pathIn', compact)).toBe(false);
    const options = { type: 'bar', compact, text: 'value' } as const;
    expect(getLabels({}, options)).toEqual([]);
    expect(getLabels({}, { ...options, label: true })).toHaveLength(1);
    expect(getLabels({}, { ...options, label: { format: '.1%' } })).toHaveLength(1);
    expect(getLegend({ visible: true, compact })).toBe(false);
    expect(getLegend({ visible: true, compact, legend: true })).toEqual({ color: {} });
    expect(getLegend({ visible: false, compact, legend: true })).toBe(false);
  });
});
