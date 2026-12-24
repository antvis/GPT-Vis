// June 2026 starts on Monday. Each row is one day, in whole yuan.
export const categories = ['餐饮', '休闲', '交通', '日用', '学习'];
export const days = [
  [28, 0, 2, 0, 10],
  [30, 8, 0, 5, 0],
  [26, 0, 4, 0, 0],
  [32, 4, 0, 0, 10],
  [24, 8, 4, 15, 0],
  [48, 42, 12, 0, 0],
  [36, 18, 8, 12, 4],
  [30, 0, 0, 0, 8],
  [26, 6, 4, 0, 0],
  [28, 0, 2, 8, 4],
  [26, 4, 0, 0, 8],
  [30, 10, 4, 12, 0],
  [52, 36, 16, 8, 0],
  [32, 24, 4, 4, 4],
  [24, 6, 2, 10, 0],
  [30, 0, 0, 0, 12],
  [32, 0, 4, 0, 0],
  [26, 4, 0, 10, 8],
  [28, 10, 4, 0, 0],
  [46, 48, 14, 0, 0],
  [38, 12, 6, 12, 4],
  [26, 0, 0, 0, 10],
  [28, 4, 4, 4, 0],
  [30, 0, 2, 0, 6],
  [24, 6, 0, 0, 4],
  [32, 10, 4, 16, 0],
  [44, 30, 10, 12, 0],
  [40, 30, 10, 0, 4],
  [28, 0, 4, 0, 8],
  [28, 8, 0, 8, 0],
].map((values, i) => ({ date: i + 1, weekend: i % 7 >= 5, values }));

export const budget = 1500;
export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

function summarize(weekend: boolean) {
  const rows = days.filter((day) => day.weekend === weekend);
  const totals = categories.map((_, i) => sum(rows.map((day) => day.values[i])));
  const total = sum(totals);
  return { count: rows.length, totals, total, average: total / rows.length };
}

export const weekday = summarize(false);
export const weekend = summarize(true);
export const spent = weekday.total + weekend.total;
export const chart = {
  type: 'column',
  group: true,
  label: false,
  data: categories.flatMap((category, i) =>
    [weekday, weekend].map((period, j) => ({
      category,
      group: j ? '周末' : '工作日',
      value: +(period.totals[i] / period.count).toFixed(2),
    })),
  ),
};
