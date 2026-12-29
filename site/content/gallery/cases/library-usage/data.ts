/**
 * 图书馆每小时进馆人次（日均）。
 *
 * 数据来源：Harmon & Sewell (2024) 论文 "Shifting temporal patterns in physical usage of a
 * health sciences library following the extension of operational hours"（Journal of the Medical
 * Library Association, 112(4):364-371, doi:10.5195/jmla.2024.1812）公开在 OSF 的门禁计数数据。
 * 原数据为 East Carolina University 的 Laupus Health Sciences Library，由 Sensource 门禁设备记录，
 * 已去除姓名等可识别信息。原始文件保存于同目录 data/GateCountsPrePost_NoExams.csv.gz
 * （11,662 行），按 CC BY 4.0 发布。按 StartDate 与 PrePost 字段，数据为
 * 2018-01-14 至 2020-01-12；686 是纳入分析的样本日数量，并非这段区间内的连续日历日。
 *
 * 口径：每行是某天某小时的进馆人次（Enters），不是馆内人数或座位占用，也不代表需求。
 * 本作品按周六、周日归为「周末」，周一至周五归为「工作日」（论文扩时本身还包括周五）。
 * 图中数值为「平均每天该小时」的进馆人次 = 该小时合计 / 样本天数。观测只覆盖 07:00—23:00，
 * 且各日实际开馆时间不同，未开馆时段的 0 表示没有记录到进馆，不能理解为没有人想进馆。
 * 分段按 CSV 的 PrePost 字段：延长开放前 2018-01-14 至 2019-01-11（含 01-11），
 * 延长开放后 2019-01-12 至 2020-01-12。
 */

export type HourPoint = {
  hour: number;
  label: string;
  weekday: number;
  weekend: number;
};

export type PeriodKey = 'all' | 'pre' | 'post';
export type DayKey = 'weekday' | 'weekend';

export const periods: { value: PeriodKey; label: string; note: string }[] = [
  {
    value: 'all',
    label: '全部数据',
    note: '2018-01-14 至 2020-01-12 · 686 个样本日（非连续日历）',
  },
  { value: 'pre', label: '延长开放前', note: '2018-01-14 至 2019-01-11 · 340 个样本日' },
  { value: 'post', label: '延长开放后', note: '2019-01-12 至 2020-01-12 · 346 个样本日' },
];

export const hourlyByPeriod: Record<PeriodKey, HourPoint[]> = {
  all: [
    { hour: 7, label: '07:00', weekday: 16.4, weekend: 0.3 },
    { hour: 8, label: '08:00', weekday: 31.1, weekend: 1.9 },
    { hour: 9, label: '09:00', weekday: 32.9, weekend: 11.4 },
    { hour: 10, label: '10:00', weekday: 37.1, weekend: 11.9 },
    { hour: 11, label: '11:00', weekday: 39.6, weekend: 11.8 },
    { hour: 12, label: '12:00', weekday: 43.2, weekend: 23.9 },
    { hour: 13, label: '13:00', weekday: 35.3, weekend: 20.0 },
    { hour: 14, label: '14:00', weekday: 33.4, weekend: 18.9 },
    { hour: 15, label: '15:00', weekday: 31.9, weekend: 16.4 },
    { hour: 16, label: '16:00', weekday: 26.3, weekend: 12.3 },
    { hour: 17, label: '17:00', weekday: 22.2, weekend: 10.8 },
    { hour: 18, label: '18:00', weekday: 20.9, weekend: 9.1 },
    { hour: 19, label: '19:00', weekday: 18.8, weekend: 8.2 },
    { hour: 20, label: '20:00', weekday: 10.5, weekend: 5.0 },
    { hour: 21, label: '21:00', weekday: 7.3, weekend: 2.7 },
    { hour: 22, label: '22:00', weekday: 2.6, weekend: 1.3 },
    { hour: 23, label: '23:00', weekday: 2.2, weekend: 1.1 },
  ],
  pre: [
    { hour: 7, label: '07:00', weekday: 17.4, weekend: 0.0 },
    { hour: 8, label: '08:00', weekday: 31.6, weekend: 0.5 },
    { hour: 9, label: '09:00', weekday: 33.5, weekend: 8.9 },
    { hour: 10, label: '10:00', weekday: 36.8, weekend: 9.2 },
    { hour: 11, label: '11:00', weekday: 41.8, weekend: 7.6 },
    { hour: 12, label: '12:00', weekday: 43.2, weekend: 28.0 },
    { hour: 13, label: '13:00', weekday: 35.1, weekend: 21.1 },
    { hour: 14, label: '14:00', weekday: 33.6, weekend: 18.5 },
    { hour: 15, label: '15:00', weekday: 31.8, weekend: 15.6 },
    { hour: 16, label: '16:00', weekday: 27.0, weekend: 11.7 },
    { hour: 17, label: '17:00', weekday: 22.4, weekend: 9.2 },
    { hour: 18, label: '18:00', weekday: 21.0, weekend: 8.0 },
    { hour: 19, label: '19:00', weekday: 18.7, weekend: 8.2 },
    { hour: 20, label: '20:00', weekday: 11.4, weekend: 5.4 },
    { hour: 21, label: '21:00', weekday: 7.7, weekend: 2.9 },
    { hour: 22, label: '22:00', weekday: 2.8, weekend: 1.7 },
    { hour: 23, label: '23:00', weekday: 2.0, weekend: 1.3 },
  ],
  post: [
    { hour: 7, label: '07:00', weekday: 15.5, weekend: 0.5 },
    { hour: 8, label: '08:00', weekday: 30.6, weekend: 3.3 },
    { hour: 9, label: '09:00', weekday: 32.4, weekend: 13.9 },
    { hour: 10, label: '10:00', weekday: 37.3, weekend: 14.5 },
    { hour: 11, label: '11:00', weekday: 37.3, weekend: 15.9 },
    { hour: 12, label: '12:00', weekday: 43.3, weekend: 19.9 },
    { hour: 13, label: '13:00', weekday: 35.5, weekend: 19.0 },
    { hour: 14, label: '14:00', weekday: 33.2, weekend: 19.2 },
    { hour: 15, label: '15:00', weekday: 31.9, weekend: 17.3 },
    { hour: 16, label: '16:00', weekday: 25.7, weekend: 12.9 },
    { hour: 17, label: '17:00', weekday: 22.0, weekend: 12.3 },
    { hour: 18, label: '18:00', weekday: 20.8, weekend: 10.1 },
    { hour: 19, label: '19:00', weekday: 18.9, weekend: 8.2 },
    { hour: 20, label: '20:00', weekday: 9.6, weekend: 4.6 },
    { hour: 21, label: '21:00', weekday: 6.8, weekend: 2.5 },
    { hour: 22, label: '22:00', weekday: 2.4, weekend: 0.9 },
    { hour: 23, label: '23:00', weekday: 2.4, weekend: 0.8 },
  ],
};

export const dayCounts: Record<PeriodKey, { weekday: number; weekend: number }> = {
  all: { weekday: 485, weekend: 201 },
  pre: { weekday: 241, weekend: 99 },
  post: { weekday: 244, weekend: 102 },
};

/** 平均每天进馆人次 = 原始合计 / 天数（用未四舍五入的总量算，避免逐小时相加的误差）。 */
export const dayAvg: Record<PeriodKey, { weekday: number; weekend: number }> = {
  all: { weekday: 411.6, weekend: 167.0 },
  pre: { weekday: 417.7, weekend: 157.8 },
  post: { weekday: 405.6, weekend: 175.9 },
};

export const peakOf = (rows: HourPoint[], key: DayKey) =>
  rows.reduce((peak, row) => (row[key] > peak[key] ? row : peak), rows[0]);

/** 每小时「工作日 − 周末」的日均差，正数表示工作日更多。 */
export const differenceRows = (rows: HourPoint[]) =>
  rows.map((row) => ({
    category: row.label,
    value: Number((row.weekday - row.weekend).toFixed(1)),
  }));
