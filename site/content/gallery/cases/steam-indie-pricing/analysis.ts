import type data from './data.json';

type View = (typeof data.views)[number];
export type PriceMetric = 'count' | 'rate';

/** Select the finding and chart annotation from the same population and metric. */
export function priceComparison(view: View, metric: PriceMetric) {
  const paid = view.bands.slice(1);
  const candidates = paid.filter((band) => band.count >= (metric === 'rate' ? 30 : 1));
  const chartBands = metric === 'rate' ? candidates : view.bands;
  const winner = [...candidates].sort((left, right) =>
    metric === 'count'
      ? right.highCount - left.highCount
      : right.highCount * left.count - left.highCount * right.count,
  )[0];
  return {
    winner,
    headline: winner
      ? `${winner.label} 档，高口碑${metric === 'count' ? '作品数量最多' : '达标率最高'}`
      : '当前样本暂无可比较的付费价格档',
    chart: {
      type: 'column',
      label: false,
      data: chartBands.flatMap((band) => {
        const value = metric === 'count' ? band.highCount : band.highShare;
        return band.count === 0 || value === null ? [] : [{ category: band.label, value }];
      }),
      annotations: winner
        ? [{ type: 'highlight', data: { category: winner.label }, style: { dimOpacity: 0.4 } }]
        : [],
    },
  };
}

export function eaComparison(view: View) {
  // A price band is the comparison unit, so both groups enter or leave together.
  const bands = view.bands.slice(1).map((band) => ({
    band,
    comparable: band.ea.every((row) => row.count >= 30),
  }));
  const comparable = bands.filter((item) => item.comparable).map((item) => item.band);
  const tableRows = bands.flatMap(({ band, comparable: canCompare }) =>
    band.ea.map((row) => ({ ...row, canCompare })),
  );
  return {
    focus: comparable.find((band) => band.label === '$10–20') ?? comparable[0],
    chartRows: tableRows.filter((row) => row.canCompare),
    tableRows,
  };
}

export const eaEmptyMessage = '当前筛选下，没有 EA 两组均达到 30 款的可比价格档。';
