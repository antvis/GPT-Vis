import { assert, describe, expect, it } from 'vitest';
import { getThemeObject } from '../../../src/theme/g2';
import type { TrendDataItem } from '../../../src/types/trend';
import { getTrendView } from '../../../src/util/component/trend';

const options = { container: {} as HTMLElement, width: 120, height: 28 };

describe.each([{ type: 'line' }, { type: 'area', stacked: false }] as const)(
  'getTrendView - compact $type',
  (chart) => {
    const theme = getThemeObject(chart.type).theme;
    const compactView = (data: TrendDataItem[]) =>
      getTrendView(chart, { compact: true, data }, options, theme);

    it('fits the data and uses the native tooltip with formatted values', () => {
      const data = [
        { time: 1, value: 1000, valueLabel: '1,000' },
        { time: 2, value: 1001 },
      ];
      const { view, tooltip, bind, points } = getTrendView(
        chart,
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
      expect(bind).toBeTypeOf('function');
      assert(tooltip);
      expect(tooltip.items[0](data[0])).toEqual({ name: 1, value: '1,000' });
    });

    it('uses axis and tooltip formats unless a sample provides its own value label', () => {
      const data = [
        { time: 1, value: 0.25 },
        { time: 2, value: 0.5, valueLabel: 'Half' },
      ];
      const { view, tooltip, compact } = getTrendView(
        chart,
        {
          data,
          compact: { axisLabels: true },
          axisXFormat: '02d',
          axisYFormat: '.0%',
          tooltip: { format: '.1%' },
        },
        options,
        theme,
      );
      assert(compact && typeof view.axis === 'object' && tooltip);
      expect(view.axis.x.labelFormatter?.(1)).toBe('01');
      expect(view.axis.y.labelFormatter(0.25, 0)).toBe('25%');
      expect(view.axis.y.labelFormatter(0.5, 1)).toBe('Half');
      expect(data.map((d) => tooltip.items[0](d).value)).toEqual(['25.0%', 'Half']);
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
        const trend = getTrendView(chart, { compact: { axisLabels: true }, data }, options, theme);
        assert(trend.compact && typeof trend.view.axis === 'object');
        return trend.view.axis;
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
  },
);
