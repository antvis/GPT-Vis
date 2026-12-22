import { LiveChart } from '../../../../app/components/LiveChart';
import type { GalleryMetadata } from '../../types';
import { dataMeta, hourlyAverage, periodCompare, summary, weekdayAverage } from './data';
import styles from './report.module.css';
import { bikePeaksChartTheme, bikePeaksColors } from './theme';

export const metadata: GalleryMetadata = {
  title: '泽西市与霍博肯共享单车：工作日与周末的出行高峰有什么不同？',
  description:
    '用 Citi Bike Jersey City 月度公开行程数据（含 Hoboken 起点），看工作日与周末的出行节律：工作日早 8 时与晚 5 时双峰，周末推迟到午后 12 时单峰。',
  author: {
    name: 'GWC246890',
    url: 'https://github.com/GWC246890',
  },
  tags: ['出行', '城市', '共享单车', '时间节律'],
  sources: [
    {
      label: 'Citi Bike Trip Data — Jersey City 月度文件（含 Hoboken 起点，2026-09 ~ 2026-11）',
      url: 'https://s3.amazonaws.com/tripdata/',
      license: 'NYCBS Data Use Policy（https://www.citibikenyc.com/data-sharing-policy）',
    },
  ],
};

function formatHour(hour: number) {
  return `${String(hour).padStart(2, '0')}:00`;
}

function formatOne(value: number) {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

function formatPercent(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}

const midday = periodCompare[1];
const evening = periodCompare[2];
const thursday = weekdayAverage[3];
const friday = weekdayAverage[4];
const saturday = weekdayAverage[5];
const sunday = weekdayAverage[6];

const weekdayTrips = dataMeta.weekdayTrips + dataMeta.weekendTrips;
const totalDays = summary.weekdayDays + summary.weekendDays;
const weekendGap = 1 - summary.weekendDailyAverage / summary.weekdayDailyAverage;
const eveningOverMorning = summary.weekdayPmPeakValue / summary.weekdayAmPeakValue - 1;
const middayLift = midday.weekend / midday.weekday - 1;
const saturdayVsFriday = 1 - saturday.value / friday.value;
const sundayVsSaturday = 1 - sunday.value / saturday.value;
const saturdayVsWeekday = saturday.value / summary.weekdayDailyAverage;

const hourlySeries = hourlyAverage.flatMap((point) => [
  { time: formatHour(point.hour), value: point.weekday, group: '工作日' },
  { time: formatHour(point.hour), value: point.weekend, group: '周末' },
]);

const periodSeries = periodCompare.flatMap((item) => [
  { category: item.period, value: item.weekday, group: '工作日' },
  { category: item.period, value: item.weekend, group: '周末' },
]);

const weekdaySeries = weekdayAverage.map((item) => ({
  category: item.day,
  value: item.value,
}));

const hourlyChartInput = {
  type: 'line',
  data: hourlySeries,
  label: false,
  axisXTitle: '小时',
  axisYTitle: '平均每小时出行量（次）',
  annotations: [
    {
      type: 'point',
      data: {
        time: formatHour(summary.weekdayAmPeakHour),
        group: '工作日',
        value: summary.weekdayAmPeakValue,
      },
      label: `早峰 ${formatHour(summary.weekdayAmPeakHour)} · ${formatOne(summary.weekdayAmPeakValue)} 次`,
      pulse: false,
    },
    {
      type: 'point',
      data: {
        time: formatHour(summary.weekdayPmPeakHour),
        group: '工作日',
        value: summary.weekdayPmPeakValue,
      },
      label: `晚峰 ${formatHour(summary.weekdayPmPeakHour)} · ${formatOne(summary.weekdayPmPeakValue)} 次`,
      pulse: false,
    },
    {
      type: 'point',
      data: {
        time: formatHour(summary.weekendPeakHour),
        group: '周末',
        value: summary.weekendPeakValue,
      },
      label: `周末峰值 ${formatHour(summary.weekendPeakHour)} · ${formatOne(summary.weekendPeakValue)} 次`,
      pulse: false,
    },
  ],
};

const periodChartInput = {
  type: 'column',
  group: true,
  data: periodSeries,
  axisYTitle: '平均每小时出行量（次）',
  annotations: [
    {
      type: 'highlight',
      data: { category: evening.period },
      style: { dimOpacity: 0.45 },
    },
  ],
};

const weekdayChartInput = {
  type: 'column',
  data: weekdaySeries,
  axisYTitle: '日均出行量（次 / 日）',
  annotations: [
    {
      type: 'highlight',
      data: weekdayAverage.filter((item) => item.isWeekend).map((item) => ({ category: item.day })),
      style: { dimOpacity: 0.45 },
    },
  ],
};

export default function JerseyCityBikePeaks() {
  return (
    <article className={styles.report} style={bikePeaksColors} aria-labelledby="jc-report-title">
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>城市与出行 · 骑行观察</span>
          <span>Citi Bike Jersey City 月度文件 · 含 Hoboken · 2026 年 9–11 月</span>
        </div>
        <div className={styles.hero}>
          <div>
            <p className={styles.kicker}>工作日 vs 周末</p>
            <h2 className={styles.heroTitle} id="jc-report-title">
              两个高峰，
              <br />
              一个<em>午后</em>单峰
            </h2>
            <p className={styles.heroLead}>
              泽西市与霍博肯三个月的共享单车行程里（JC 月度文件，含 Hoboken
              起点），工作日与周末的出行高峰并不在同一个时间。工作日早晚各有一个峰值，周末的高峰则推迟到了中午。
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>周末峰值较工作日早峰</span>
            <strong>
              晚 {summary.weekendPeakDelayHours} <small>小时</small>
            </strong>
            <span>
              {formatHour(summary.weekdayAmPeakHour)} → {formatHour(summary.weekendPeakHour)} ·{' '}
              {formatOne(summary.weekdayAmPeakValue)} → {formatOne(summary.weekendPeakValue)}{' '}
              次/小时
            </span>
          </div>
        </div>
        <nav className={styles.chapters} aria-label="章节导航">
          <a href="#chapter-commute">01 工作日双峰</a>
          <a href="#chapter-weekend">02 周末的午后</a>
          <a href="#chapter-week">03 一周的节律</a>
        </nav>
      </header>

      <div className={styles.body}>
        <dl className={styles.metrics}>
          <div>
            <dt>有效骑行（{totalDays} 天）</dt>
            <dd>
              {weekdayTrips.toLocaleString('en-US')} <small>次</small>
            </dd>
          </div>
          <div>
            <dt>工作日日均</dt>
            <dd>
              {formatOne(summary.weekdayDailyAverage)} <small>次 / 日</small>
            </dd>
          </div>
          <div>
            <dt>周末日均</dt>
            <dd>
              {formatOne(summary.weekendDailyAverage)} <small>次 / 日</small>
            </dd>
          </div>
          <div>
            <dt>周末日均较工作日</dt>
            <dd>−{formatPercent(weekendGap)}</dd>
          </div>
        </dl>

        <section className={styles.chapter} id="chapter-commute" aria-labelledby="jc-commute-title">
          <p className={styles.eyebrow}>01 / 工作日双峰</p>
          <h3 className={styles.chapterTitle} id="jc-commute-title">
            工作日：早 8 点先抬头，傍晚 5 点才是主峰
          </h3>
          <p className={styles.chapterLead}>
            把每个工作日按小时平均后，曲线在 08:00 与 17:00 各出现一个峰。晚高峰（
            {formatOne(summary.weekdayPmPeakValue)} 次/小时）比早高峰（
            {formatOne(summary.weekdayAmPeakValue)} 次/小时）高约{' '}
            {formatPercent(eveningOverMorning)}
            ，傍晚时段的行程分布更集中；而周末傍晚同一时段（17:00）只有{' '}
            {formatOne(hourlyAverage[17].weekend)} 次/小时。
          </p>
          <figure className={styles.chartFigure}>
            <figcaption className={styles.chartHead}>
              <strong>工作日与周末：逐小时平均出行量</strong>
              <span>单位：次 / 小时</span>
            </figcaption>
            <LiveChart
              input={hourlyChartInput}
              theme={bikePeaksChartTheme}
              label={`工作日与周末逐小时平均出行量折线图：工作日 08 时 ${formatOne(summary.weekdayAmPeakValue)} 次、17 时 ${formatOne(summary.weekdayPmPeakValue)} 次双峰，周末 12 时 ${formatOne(summary.weekendPeakValue)} 次单峰`}
              height={320}
              translateInput={false}
            />
          </figure>
          <aside className={styles.readingNote}>
            <strong>图旁注释</strong>
            <p>
              工作日 08:00 早峰 <b>{formatOne(summary.weekdayAmPeakValue)} 次/小时</b>，17:00
              晚峰升至 <b>{formatOne(summary.weekdayPmPeakValue)} 次/小时</b>；周末早峰消失，12:00
              达到 {formatOne(summary.weekendPeakValue)} 次/小时，比工作日早峰晚{' '}
              {summary.weekendPeakDelayHours} 小时。
            </p>
          </aside>
        </section>

        <section className={styles.chapter} id="chapter-weekend" aria-labelledby="jc-weekend-title">
          <p className={styles.eyebrow}>02 / 周末的午后</p>
          <h3 className={styles.chapterTitle} id="jc-weekend-title">
            周末：早晨不起峰，午间 11–14 时反超工作日
          </h3>
          <p className={styles.chapterLead}>
            周末并没有整天冷清：凌晨 0–3 时的骑行量高于工作日，上午 10
            时后曲线才明显抬升。把一天分成四个时段看，
            {midday.period}是周末唯一高于工作日的时段。
          </p>
          <figure className={styles.chartFigure}>
            <figcaption className={styles.chartHead}>
              <strong>四个时段的平均每小时出行量</strong>
              <span>单位：次 / 小时 · 按日期类型平均</span>
            </figcaption>
            <LiveChart
              input={periodChartInput}
              theme={bikePeaksChartTheme}
              label={`四个时段的平均每小时出行量对比柱状图（工作日与周末）：早高峰 7–9 时 ${formatOne(periodCompare[0].weekday)} 对 ${formatOne(periodCompare[0].weekend)}，午间 11–14 时 ${formatOne(midday.weekday)} 对 ${formatOne(midday.weekend)}，晚高峰 17–19 时 ${formatOne(evening.weekday)} 对 ${formatOne(evening.weekend)}`}
              height={300}
              translateInput={false}
            />
          </figure>
          <aside className={styles.readingNote}>
            <strong>图旁注释 · 差异最大时段</strong>
            <p>
              <b>
                {evening.period}：工作日 {formatOne(evening.weekday)} 次/小时，周末仅{' '}
                {formatOne(evening.weekend)} 次/小时
              </b>
              ；而{midday.period}周末 {formatOne(midday.weekend)} 次/小时，比工作日的{' '}
              {formatOne(midday.weekday)} 次/小时高 {formatPercent(middayLift)}。
            </p>
          </aside>
        </section>

        <section className={styles.chapter} id="chapter-week" aria-labelledby="jc-week-title">
          <p className={styles.eyebrow}>03 / 一周的节律</p>
          <h3 className={styles.chapterTitle} id="jc-week-title">
            周六紧贴工作日，周日才真正“慢下来”
          </h3>
          <p className={styles.chapterLead}>
            按周内各天看，周四以 {formatOne(thursday.value)} 次居全周最高；周六的{' '}
            {formatOne(saturday.value)} 次仍有工作日日均的 {formatPercent(saturdayVsWeekday)}
            ，周日则回落到 {formatOne(sunday.value)} 次，为全周最低。
          </p>
          <figure className={styles.chartFigure}>
            <figcaption className={styles.chartHead}>
              <strong>周一至周日：日均出行量</strong>
              <span>周末两天已用高亮标出 · 单位：次 / 日</span>
            </figcaption>
            <LiveChart
              input={weekdayChartInput}
              theme={bikePeaksChartTheme}
              label={`周一至周日日均出行量柱状图：周四最高 ${formatOne(thursday.value)} 次，周六 ${formatOne(saturday.value)} 次，周日最低 ${formatOne(sunday.value)} 次`}
              height={290}
              translateInput={false}
            />
          </figure>
          <aside className={styles.readingNote}>
            <strong>图旁注释</strong>
            <p>
              周六 {formatOne(saturday.value)} 次仅比周五低 {formatPercent(saturdayVsFriday)}；周日{' '}
              {formatOne(sunday.value)} 次为全周最低，比周六低 {formatPercent(sundayVsSaturday)}
              ，是周末真正“慢下来”的一天。
            </p>
          </aside>
        </section>

        <footer className={styles.footer}>
          <span>
            数据来源：Citi Bike Trip Data — Jersey City 月度文件（含 Hoboken 起点，S3 tripdata）·{' '}
            {dataMeta.window.replace(' .. ', ' ~ ')} · 已剔除 Labor Day、Columbus Day、Veterans
            Day、Thanksgiving Day · 有效 {summary.weekdayDays} 个工作日 /{' '}
            {summary.weekendDays} 个周末日
          </span>
          <span>
            口径：按 started_at 所在小时聚合的日均出行量，样本含 Hoboken
            起点，峰值仅描述行程分布；扫描{' '}
            {dataMeta.stats.scannedRows.toLocaleString('en-US')} 行，超窗口{' '}
            {dataMeta.stats.outsideWindowRows} 行、节假日{' '}
            {dataMeta.stats.holidayRows.toLocaleString('en-US')} 行已剔除
          </span>
        </footer>
      </div>
    </article>
  );
}
