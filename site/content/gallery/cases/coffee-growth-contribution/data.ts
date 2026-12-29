// 数据来源：Kaggle · Maven Roasters Coffee Shop Sales（CC0）。
// 由同目录 prepare_data.py 从 149,116 笔原始交易聚合生成，金额单位为美元。
// 口径：营收 = unit_price × transaction_qty；Q1 = 1—3 月，Q2 = 4—6 月，均取月均值。

export type StoreName = 'Astoria' | "Hell's Kitchen" | 'Lower Manhattan';

export interface MonthPoint {
  month: string;
  revenue: number;
  orders: number;
}

export interface StoreGrowthRow {
  store: StoreName;
  q1Avg: number;
  q2Avg: number;
  growth: number;
  sharePct: number;
}

export interface CategoryGrowthRow {
  name: string;
  q1Avg: number;
  q2Avg: number;
  growth: number;
  sharePct: number;
}

export const stores: StoreName[] = ['Astoria', "Hell's Kitchen", 'Lower Manhattan'];

export const monthlyTotals: MonthPoint[] = [
  { month: '1月', revenue: 81677.74, orders: 17314 },
  { month: '2月', revenue: 76145.19, orders: 16359 },
  { month: '3月', revenue: 98834.68, orders: 21229 },
  { month: '4月', revenue: 118941.08, orders: 25335 },
  { month: '5月', revenue: 156727.76, orders: 33527 },
  { month: '6月', revenue: 166485.88, orders: 35352 },
];

export const storeMonthly: Record<StoreName, MonthPoint[]> = {
  Astoria: [
    { month: '1月', revenue: 27313.66, orders: 5913 },
    { month: '2月', revenue: 25105.34, orders: 5490 },
    { month: '3月', revenue: 32835.43, orders: 7180 },
    { month: '4月', revenue: 39477.61, orders: 8556 },
    { month: '5月', revenue: 52428.76, orders: 11475 },
    { month: '6月', revenue: 55083.11, orders: 11985 },
  ],
  "Hell's Kitchen": [
    { month: '1月', revenue: 27820.65, orders: 5868 },
    { month: '2月', revenue: 25719.8, orders: 5606 },
    { month: '3月', revenue: 33110.57, orders: 7267 },
    { month: '4月', revenue: 40304.14, orders: 8629 },
    { month: '5月', revenue: 52598.93, orders: 11294 },
    { month: '6月', revenue: 56957.08, orders: 12071 },
  ],
  'Lower Manhattan': [
    { month: '1月', revenue: 26543.43, orders: 5533 },
    { month: '2月', revenue: 25320.05, orders: 5263 },
    { month: '3月', revenue: 32888.68, orders: 6782 },
    { month: '4月', revenue: 39159.33, orders: 8150 },
    { month: '5月', revenue: 51700.07, orders: 10758 },
    { month: '6月', revenue: 54445.69, orders: 11296 },
  ],
};

export const storeGrowth: StoreGrowthRow[] = [
  { store: "Hell's Kitchen", q1Avg: 28883.67, q2Avg: 49953.38, growth: 21069.71, sharePct: 34.1 },
  { store: 'Astoria', q1Avg: 28418.14, q2Avg: 48996.49, growth: 20578.35, sharePct: 33.3 },
  { store: 'Lower Manhattan', q1Avg: 28250.72, q2Avg: 48435.03, growth: 20184.31, sharePct: 32.6 },
];

export const categoryGrowth: CategoryGrowthRow[] = [
  { name: '咖啡', q1Avg: 32943.13, q2Avg: 57041.02, growth: 24097.88, sharePct: 39.0 },
  { name: '茶饮', q1Avg: 24088.67, q2Avg: 41379.98, growth: 17291.32, sharePct: 28.0 },
  { name: '烘焙', q1Avg: 10159.05, q2Avg: 17279.5, growth: 7120.45, sharePct: 11.5 },
  { name: '巧克力饮品', q1Avg: 8907.83, q2Avg: 15230.83, growth: 6323.0, sharePct: 10.2 },
  { name: '咖啡豆', q1Avg: 4859.65, q2Avg: 8502.1, growth: 3642.45, sharePct: 5.9 },
  { name: '品牌周边', q1Avg: 1642.0, q2Avg: 2893.67, growth: 1251.67, sharePct: 2.0 },
  { name: '散茶', q1Avg: 1406.22, q2Avg: 2331.65, growth: 925.43, sharePct: 1.5 },
  { name: '风味糖浆', q1Avg: 1025.6, q2Avg: 1777.33, growth: 751.73, sharePct: 1.2 },
  { name: '包装巧克力', q1Avg: 520.39, q2Avg: 948.83, growth: 428.44, sharePct: 0.7 },
];

export const storeCategoryGrowth: Record<StoreName, CategoryGrowthRow[]> = {
  Astoria: [
    { name: '咖啡', q1Avg: 10920.52, q2Avg: 18994.25, growth: 8073.73, sharePct: 39.2 },
    { name: '茶饮', q1Avg: 8257.03, q2Avg: 14356.27, growth: 6099.23, sharePct: 29.6 },
    { name: '巧克力饮品', q1Avg: 3203.83, q2Avg: 5574.58, growth: 2370.75, sharePct: 11.5 },
    { name: '烘焙', q1Avg: 3296.58, q2Avg: 5570.0, growth: 2273.42, sharePct: 11.0 },
    { name: '咖啡豆', q1Avg: 1288.97, q2Avg: 2117.43, growth: 828.47, sharePct: 4.0 },
    { name: '品牌周边', q1Avg: 697.33, q2Avg: 1121.67, growth: 424.33, sharePct: 2.1 },
    { name: '散茶', q1Avg: 404.38, q2Avg: 660.28, growth: 255.9, sharePct: 1.2 },
    { name: '风味糖浆', q1Avg: 221.33, q2Avg: 366.93, growth: 145.6, sharePct: 0.7 },
    { name: '包装巧克力', q1Avg: 128.16, q2Avg: 235.08, growth: 106.92, sharePct: 0.5 },
  ],
  "Hell's Kitchen": [
    { name: '咖啡', q1Avg: 11191.3, q2Avg: 19216.25, growth: 8024.95, sharePct: 38.1 },
    { name: '茶饮', q1Avg: 7998.52, q2Avg: 13568.58, growth: 5570.07, sharePct: 26.4 },
    { name: '烘焙', q1Avg: 3368.08, q2Avg: 5760.9, growth: 2392.82, sharePct: 11.4 },
    { name: '巧克力饮品', q1Avg: 2883.17, q2Avg: 4978.92, growth: 2095.75, sharePct: 9.9 },
    { name: '咖啡豆', q1Avg: 2139.37, q2Avg: 4072.33, growth: 1932.97, sharePct: 9.2 },
    { name: '散茶', q1Avg: 539.08, q2Avg: 948.03, growth: 408.95, sharePct: 1.9 },
    { name: '风味糖浆', q1Avg: 346.4, q2Avg: 612.53, growth: 266.13, sharePct: 1.3 },
    { name: '品牌周边', q1Avg: 216.67, q2Avg: 430.67, growth: 214.0, sharePct: 1.0 },
    { name: '包装巧克力', q1Avg: 201.09, q2Avg: 365.17, growth: 164.08, sharePct: 0.8 },
  ],
  'Lower Manhattan': [
    { name: '咖啡', q1Avg: 10831.32, q2Avg: 18830.52, growth: 7999.2, sharePct: 39.6 },
    { name: '茶饮', q1Avg: 7833.12, q2Avg: 13455.13, growth: 5622.02, sharePct: 27.9 },
    { name: '烘焙', q1Avg: 3494.38, q2Avg: 5948.6, growth: 2454.21, sharePct: 12.2 },
    { name: '巧克力饮品', q1Avg: 2820.83, q2Avg: 4677.33, growth: 1856.5, sharePct: 9.2 },
    { name: '咖啡豆', q1Avg: 1431.32, q2Avg: 2312.33, growth: 881.02, sharePct: 4.4 },
    { name: '品牌周边', q1Avg: 728.0, q2Avg: 1341.33, growth: 613.33, sharePct: 3.0 },
    { name: '风味糖浆', q1Avg: 457.87, q2Avg: 797.87, growth: 340.0, sharePct: 1.7 },
    { name: '散茶', q1Avg: 462.75, q2Avg: 723.33, growth: 260.58, sharePct: 1.3 },
    { name: '包装巧克力', q1Avg: 191.14, q2Avg: 348.58, growth: 157.45, sharePct: 0.8 },
  ],
};
