import { describe, expect, it } from 'vitest';
import {
  eaComparison,
  priceComparison,
} from '../../site/content/gallery/cases/steam-indie-pricing/analysis';
import data from '../../site/content/gallery/cases/steam-indie-pricing/data.json';

const defaultView =
  data.views.find(
    (view) => view.minimum === 50 && view.cohort === 'all' && view.priceMode === 'price',
  ) ?? data.views[0];
const edgeView =
  data.views.find(
    (view) => view.minimum === 100 && view.cohort === 'recent' && view.priceMode === 'base',
  ) ?? data.views[0];

describe('Steam price findings', () => {
  it('distinguishes the count leader from the rate leader and highlights that same band', () => {
    const count = priceComparison(defaultView, 'count');
    expect(count.winner).toMatchObject({ label: '$0–5', highCount: 340 });
    expect(count.headline).toContain('$0–5');
    expect(count.chart.data.find((row) => row.category === '$0–5')?.value).toBe(340);
    expect(count.chart.annotations[0]?.data.category).toBe('$0–5');

    const rate = priceComparison(defaultView, 'rate');
    expect(rate.winner).toMatchObject({ label: '$30+', highCount: 6, count: 48, highShare: 12.5 });
    expect(rate.headline).toContain('$30+');
    expect(rate.chart.data.find((row) => row.category === '$30+')?.value).toBe(12.5);
    expect(rate.chart.annotations[0]?.data.category).toBe('$30+');
  });

  it('selects a global maximum for both metrics across every filter combination', () => {
    for (const view of data.views) {
      for (const metric of ['count', 'rate'] satisfies Array<'count' | 'rate'>) {
        const result = priceComparison(view, metric);
        const candidates = view.bands
          .slice(1)
          .filter((band) => band.count >= (metric === 'rate' ? 30 : 1));
        if (metric === 'rate') {
          expect(result.chart.data).toEqual(
            candidates.map((band) => ({ category: band.label, value: band.highShare })),
          );
        }
        const values = candidates.map((band) =>
          metric === 'count' ? band.highCount : band.highCount / band.count,
        );
        const winner = result.winner;
        expect(winner).toBeDefined();
        if (!winner) throw new Error('A nonempty sample must have a leader');
        expect(metric === 'count' ? winner.highCount : winner.highCount / winner.count).toBe(
          Math.max(...values),
        );
        expect(result.chart.annotations[0]?.data.category).toBe(winner.label);
      }
    }
  });
});

describe('Steam EA paired comparisons', () => {
  it('renders no chart groups for the reviewer edge case while keeping all sample counts', () => {
    const result = eaComparison(edgeView);
    expect(result.chartRows).toEqual([]);
    expect(result.focus).toBeUndefined();
    expect(result.tableRows.map((row) => row.count)).toEqual([3, 92, 3, 71, 13, 145, 1, 31, 0, 5]);
    expect(result.tableRows.every((row) => !row.canCompare)).toBe(true);
  });

  it.each([
    [30, 29, 0],
    [29, 30, 0],
    [30, 30, 2],
  ])(
    'requires both groups at the boundary: %i and %i produce %i chart rows',
    (earlyCount, otherCount, chartRows) => {
      const view = {
        ...edgeView,
        bands: edgeView.bands.map((band, index) =>
          index === 1
            ? {
                ...band,
                ea: band.ea.map((row, group) => ({
                  ...row,
                  count: group === 0 ? earlyCount : otherCount,
                })),
              }
            : band,
        ),
      };
      const result = eaComparison(view);
      expect(result.chartRows).toHaveLength(chartRows);
      expect(result.tableRows).toHaveLength(10);
    },
  );

  it('never produces one-sided bands, and shares eligibility with the table and focus text', () => {
    for (const view of data.views) {
      const result = eaComparison(view);
      expect(result.tableRows).toHaveLength(10);
      const labels = new Set(result.chartRows.map((row) => row.label));
      for (const label of labels) {
        const pair = result.chartRows.filter((row) => row.label === label);
        expect(pair).toHaveLength(2);
        expect(pair.every((row) => row.count >= 30 && row.canCompare)).toBe(true);
      }
      expect(result.tableRows.filter((row) => row.canCompare)).toEqual(result.chartRows);
      if (result.focus) expect(labels.has(result.focus.label)).toBe(true);
    }
  });
});
