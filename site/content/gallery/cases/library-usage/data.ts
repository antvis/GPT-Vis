/**
 * 图书馆分时入馆人次（模拟数据）。
 *
 * 口径：以典型高校图书馆开放时间 08:00—22:00 为基准，按小时统计入馆人次。
 * 工作日呈「上午开馆 + 晚间自习」双峰；周末整体后移，午后到晚间为单一高峰。
 * 数据为演示用途模拟生成，不代表任何真实图书馆的到馆记录。
 */

export type HourBucket = {
  hour: string;
  weekday: number;
  weekend: number;
};

// 每小时入馆人次：08:00 起至 21:00 止（共 14 个时段）。
export const hourlyVisits: HourBucket[] = [
  { hour: '08', weekday: 120, weekend: 30 },
  { hour: '09', weekday: 260, weekend: 70 },
  { hour: '10', weekday: 310, weekend: 110 },
  { hour: '11', weekday: 280, weekend: 150 },
  { hour: '12', weekday: 190, weekend: 190 },
  { hour: '13', weekday: 210, weekend: 230 },
  { hour: '14', weekday: 250, weekend: 280 },
  { hour: '15', weekday: 240, weekend: 310 },
  { hour: '16', weekday: 230, weekend: 330 },
  { hour: '17', weekday: 260, weekend: 350 },
  { hour: '18', weekday: 340, weekend: 400 },
  { hour: '19', weekday: 420, weekend: 430 },
  { hour: '20', weekday: 390, weekend: 360 },
  { hour: '21', weekday: 240, weekend: 190 },
];

const sum = (rows: HourBucket[], key: 'weekday' | 'weekend') =>
  rows.reduce((total, row) => total + row[key], 0);

const peakOf = (rows: HourBucket[], key: 'weekday' | 'weekend') =>
  rows.reduce((peak, row) => (row[key] > peak[key] ? row : peak), rows[0]);

export const weekdayTotal = sum(hourlyVisits, 'weekday');
export const weekendTotal = sum(hourlyVisits, 'weekend');
export const weekdayPeak = peakOf(hourlyVisits, 'weekday');
export const weekendPeak = peakOf(hourlyVisits, 'weekend');

/** 工作日双峰：上午 10 点、晚间 19 点；周末峰值后移到 19 点且午后更饱满。 */
export const weekdayMorning = hourlyVisits.find((row) => row.hour === '10')!;
export const weekdayEvening = hourlyVisits.find((row) => row.hour === '19')!;

// 单系列折线数据（GPT-Vis line：time + value）。
export const weekdaySeries = hourlyVisits.map((row) => ({ time: `${row.hour}:00`, value: row.weekday }));
export const weekendSeries = hourlyVisits.map((row) => ({ time: `${row.hour}:00`, value: row.weekend }));

// 分组柱状对比：按关键时段比较工作日与周末。
const keyHours = ['10', '15', '19', '21'];
export const comparisonData = keyHours.flatMap((hour) => {
  const row = hourlyVisits.find((item) => item.hour === hour)!;
  return [
    { category: `${hour}:00`, group: '工作日', value: row.weekday },
    { category: `${hour}:00`, group: '周末', value: row.weekend },
  ];
});
