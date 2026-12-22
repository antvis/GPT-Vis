import { assert, describe, expect, it } from 'vitest';
import { getThemeObject } from '../../../src/theme/g2';
import type { TrendDataItem } from '../../../src/types/trend';
import { getTrendView } from '../../../src/util/component/trend';
import { bindCompactTooltip } from '../../../src/util/component/trend-tooltip';

const options = { container: {} as HTMLElement, width: 120, height: 28 };

describe.each(['line', 'area'] as const)('getTrendView - compact %s', (type) => {
  const theme = getThemeObject(type).theme;
  const compactView = (data: TrendDataItem[]) =>
    getTrendView(type, { compact: true, data }, options, theme);

  it('fits the data and uses the native tooltip with formatted values', () => {
    const data = [
      { time: 1, value: 1000, valueLabel: '1,000' },
      { time: 2, value: 1001 },
    ];
    const { view, tooltip, bind, points } = getTrendView(
      type,
      { data, compact: true, title: 'Hidden' },
      options,
      theme,
    );
    expect(view).toMatchObject({
      axis: false,
      legend: false,
      title: '',
      animate: false,
      interaction: { tooltip: { series: true, crosshairsY: true, marker: true } },
      scale: { y: { nice: false, zero: false, domain: [999.9, 1001.1] } },
    });
    expect(points).toBeUndefined();
    expect(bind).toBe(bindCompactTooltip);
    assert(tooltip);
    expect(tooltip.items[0](data[0])).toEqual({ name: 1, value: '1,000' });
  });

  it('shows only isolated observations in mixed series', () => {
    const a = { time: 'Tue', group: 'A', value: 20 };
    const b = { time: 'Tue', group: 'B', value: 80 };
    const next = { ...a, time: 'Wed' };
    const { points } = compactView([a, b]);
    assert(points && 'visibility' in points);
    expect([a, b].map(points.visibility)).toEqual(['visible', 'visible']);
    const mixed = compactView([a, b, next]).points;
    assert(mixed && 'visibility' in mixed);
    expect([a, b, next].map(mixed.visibility)).toEqual(['hidden', 'visible', 'hidden']);
    expect(compactView([a, b, next, { ...b, time: 'Wed' }]).points).toBeUndefined();
  });

  it('labels sparse dates and actual extremes without drawing axes or tick marks', () => {
    const axes = (data: TrendDataItem[]) => {
      const { view } = getTrendView(type, { compact: { axisLabels: true }, data }, options, theme);
      assert('animate' in view && typeof view.axis === 'object');
      return view.axis;
    };
    const series = Array.from({ length: 14 }, (_, i) => ({
      time: `Day ${i + 1}`,
      value: 100 - i,
      valueLabel: `${100 - i}%`,
    }));
    const { x, y } = axes(series);
    for (const axis of [x, y])
      expect(axis).toMatchObject({ line: false, tick: false, title: false });
    expect(x.tickMethod()).toEqual(['Day 1', 'Day 7', 'Day 14']);
    expect(y.tickMethod(85, 102)).toEqual([87, 100]);
    expect(y.labelFormatter(87, 0)).toBe('87%');
    expect(axes(series.slice(0, 1)).y.tickMethod(99, 101)).toEqual([100]);
  });

  it('centers a constant series and keeps a lone observation visible', () => {
    expect(compactView([]).view.scale.y).toMatchObject({ domain: undefined });
    const flat = ['Mon', 'Tue'].map((time) => ({ time, value: -100 }));
    expect(compactView(flat).view.scale).toMatchObject({
      x: { type: 'point' },
      y: { domain: [-101, -99] },
    });
    expect(compactView(flat.slice(0, 1)).points).toBeDefined();
  });
});
