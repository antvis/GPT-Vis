import { describe, expect, it } from 'vitest';
import { getChartAnimation, getChartTitle, getCompact, getLabels, getLegend } from '../../src/util';

describe('getCompact', () => {
  it.each([undefined, false])('preserves regular layout when compact is %s', (config) => {
    const compact = getCompact(config);
    const regular = { title: 'Sales', legend: true, axis: { y: {} }, margin: 16 };
    expect(compact.enabled).toBe(false);
    expect({ ...regular, ...compact.layout }).toEqual(regular);
  });

  it('keeps shorthand and object defaults equivalent without imposing a chart scale', () => {
    const compact = getCompact(true);
    expect(getCompact({})).toEqual(compact);
    expect(getCompact({ axisLabels: false })).toEqual(compact);
    expect(compact.layout).toEqual({ margin: 0, animate: false });
    expect(compact.axisLabels).toBe(false);
    expect(getCompact({ axisLabels: true }).axisLabels).toBe(true);
  });

  it('applies compact defaults without overriding explicit label and legend options', () => {
    const compact = getCompact(true);
    expect(getChartTitle('Sales', '2026', compact)).toBe('');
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
