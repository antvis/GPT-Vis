// Deterministic synthetic records, authored for this demo. Amounts are in CNY.
// Each row represents one region and one week; visits and orders are counts.
export const regions = ['华东', '华南', '华北'] as const;
export const weeks = ['10/05', '10/12', '10/19', '10/26', '11/02', '11/09', '11/16', '11/23'];

const ordersByRegion = [
  [145, 158, 152, 174, 189, 205, 218, 232],
  [112, 120, 128, 124, 146, 154, 169, 177],
  [85, 92, 88, 104, 110, 117, 125, 136],
];
const visitsByRegion = [
  [3180, 3230, 3160, 3670, 3440, 4100, 4910, 4340],
  [2370, 2530, 2800, 2770, 2910, 3050, 3610, 3290],
  [1810, 1920, 1890, 2090, 2350, 2560, 2730, 2610],
];
const basketValues = [96, 88, 105];

export const records = regions.flatMap((region, index) =>
  weeks.map((week, weekIndex) => {
    const orders = ordersByRegion[index][weekIndex];
    return {
      region,
      week,
      weekIndex,
      orders,
      revenue: orders * basketValues[index],
      visits: visitsByRegion[index][weekIndex],
    };
  }),
);

export function summarize(rows: typeof records) {
  const revenue = rows.reduce((sum, row) => sum + row.revenue, 0);
  const orders = rows.reduce((sum, row) => sum + row.orders, 0);
  const visits = rows.reduce((sum, row) => sum + row.visits, 0);
  return { revenue, orders, visits, conversion: visits ? (orders / visits) * 100 : 0 };
}
