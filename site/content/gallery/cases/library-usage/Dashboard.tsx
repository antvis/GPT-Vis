'use client';

import { useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import styles from '../../../../app/gallery/official-example.module.css';
import { cn } from '../../../../app/lib/cn';
import {
  dayAvg,
  dayCounts,
  differenceRows,
  hourlyByPeriod,
  peakOf,
  periods,
  type DayKey,
  type PeriodKey,
} from './data';
import { libraryChartTheme, libraryColors } from './theme';

const number = (value: number) => value.toLocaleString('zh-CN', { maximumFractionDigits: 1 });

const dayOptions: { value: DayKey | 'both'; label: string }[] = [
  { value: 'weekday', label: '工作日' },
  { value: 'weekend', label: '周末' },
  { value: 'both', label: '工作日 + 周末' },
];

export default function LibraryUsageDashboard() {
  const [period, setPeriod] = useState<PeriodKey>('all');
  const [day, setDay] = useState<DayKey | 'both'>('both');

  const periodInfo = periods.find((item) => item.value === period)!;
  const rows = hourlyByPeriod[period];
  const counts = dayCounts[period];

  const weekdayTotal = dayAvg[period].weekday;
  const weekendTotal = dayAvg[period].weekend;
  const weekdayPeak = peakOf(rows, 'weekday');
  const weekendPeak = peakOf(rows, 'weekend');
  const isBoth = day === 'both';
  const currentTotal = day === 'weekday' ? weekdayTotal : weekendTotal;
  const currentPeak = day === 'weekend' ? weekendPeak : weekdayPeak;
  const noon = rows.find((row) => row.hour === 12)!;
  const noonRatio = (noon.weekday / noon.weekend).toFixed(1);
  const evening = rows.find((row) => row.hour === 18)!;
  const eveningRatio = (evening.weekday / evening.weekend).toFixed(1);
  const morning = rows.find((row) => row.hour === 7)!;

  const lineData = rows.flatMap((row) => {
    if (day === 'weekday') return [{ time: row.label, value: row.weekday }];
    if (day === 'weekend') return [{ time: row.label, value: row.weekend }];
    return [
      { time: row.label, value: row.weekday, group: '工作日' },
      { time: row.label, value: row.weekend, group: '周末' },
    ];
  });

  const peakTime = currentPeak.label;

  const weekendGain =
    period === 'post' ? Number((weekendTotal - dayAvg.pre.weekend).toFixed(1)) : null;

  return (
    <article
      className={cn(styles.frame, styles.dashboard)}
      style={libraryColors}
      data-library-usage
    >
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>校园 / 图书馆</span>
          <span>逐小时门禁数据 · 2018—2020</span>
        </div>
        <div className={styles.hero}>
          <div>
            <h2>图书馆几点人最多？</h2>
            <p>
              这里用的是一所大学健康科学图书馆两年间的门禁记录，每小时记一次进门人数。工作日和周末的曲线形状不同：工作日从早上开始人就陆续进来，中午前后最多，傍晚慢慢变少；周末上午几乎没人，午后才开始忙起来。
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>
              {periodInfo.label} · {isBoth ? '工作日' : day === 'weekday' ? '工作日' : '周末'}
            </span>
            <strong>
              {number(isBoth ? weekdayTotal : currentTotal)} <small>人次 / 天</small>
            </strong>
            <span>
              {isBoth
                ? `工作日日均 ${number(weekdayTotal)}，周末日均 ${number(weekendTotal)}`
                : `最忙在 ${peakTime}，约 ${number(currentPeak[day as DayKey])} 人次`}
            </span>
          </div>
        </div>
      </header>

      <div className={styles.dashboardLayout}>
        <aside className={styles.controls} aria-label="筛选">
          <p className={styles.controlLabel}>筛选</p>
          <div className={styles.filters}>
            <div className={styles.filter}>
              <label htmlFor="library-period">时期</label>
              <select
                id="library-period"
                value={period}
                onChange={(event) => setPeriod(event.target.value as PeriodKey)}
              >
                {periods.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.filter}>
              <label htmlFor="library-day">日子</label>
              <select
                id="library-day"
                value={day}
                onChange={(event) => setDay(event.target.value as DayKey | 'both')}
              >
                {dayOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.controlSummary}>
            <p className={styles.muted} role="status">
              {periodInfo.note}
            </p>
            <p className={styles.muted}>
              样本 {counts.weekday} 个工作日、{counts.weekend} 个周末
            </p>
            <button
              type="button"
              className={styles.reset}
              disabled={period === 'all' && day === 'both'}
              onClick={() => {
                setPeriod('all');
                setDay('both');
              }}
            >
              重置
            </button>
          </div>
        </aside>

        <div className={styles.body}>
          <dl className={cn(styles.metrics, styles.dashboardMetrics)}>
            <div>
              <dt>工作日日均</dt>
              <dd>{number(weekdayTotal)} 人次</dd>
            </div>
            <div>
              <dt>周末日均</dt>
              <dd>{number(weekendTotal)} 人次</dd>
            </div>
            <div>
              <dt>工作日最挤</dt>
              <dd>{weekdayPeak.label}</dd>
            </div>
            <div>
              <dt>周末最挤</dt>
              <dd>{weekendPeak.label}</dd>
            </div>
          </dl>

          <div className={styles.chartRow}>
            <section className={styles.chartBox} aria-labelledby="library-chart-title">
              <div className={styles.chartHead}>
                <h3 id="library-chart-title">
                  <span aria-hidden="true">01</span>每小时进馆人次
                </h3>
                <p>日均 · {periodInfo.label}</p>
              </div>
              <LiveChart
                input={{
                  type: 'line',
                  data: lineData,
                }}
                theme={libraryChartTheme}
                label={`${periodInfo.label}每小时平均进馆人次`}
                height={260}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="library-gap-title">
              <div className={styles.chartHead}>
                <h3 id="library-gap-title">
                  <span aria-hidden="true">02</span>工作日比周末多多少
                </h3>
                <p>人次 / 小时 · 正数表示工作日更多</p>
              </div>
              <LiveChart
                input={{
                  type: 'bar',
                  label: false,
                  data: differenceRows(rows),
                }}
                theme={libraryChartTheme}
                label="每个小时工作日与周末平均进馆人次的差"
                height={260}
                translateInput={false}
              />
            </section>
          </div>

          <aside className={styles.readingNote}>
            <strong>
              {period === 'pre'
                ? `延长开放前，周末日均 ${number(weekendTotal)} 人次；同样时段的工作日 ${number(weekdayTotal)} 人次`
                : period === 'post'
                  ? `延长开放后，周末日均 ${number(weekendTotal)} 人次，比之前多 ${number(weekendGain!)} 人次`
                  : `平均每天，工作日进馆 ${number(weekdayTotal)} 人次，周末 ${number(weekendTotal)} 人次`}
            </strong>
            <p>
              工作日和周末的高峰都在中午 12 点前后。早上 7—8 点周末几乎没有进馆记录（{morning.weekend}{' '}
              人次/小时），9 点后才慢慢有人。12 点这个小时，工作日平均进馆人次是周末的 {noonRatio}{' '}
              倍；到傍晚 18 点则是 {eveningRatio} 倍。周末人数在延长开放后略有增加，但和工作日的差距依然明显。
            </p>
          </aside>

          <details className={styles.disclosure}>
            <summary>数据来源与口径</summary>
            <p>
              数据来自 Harmon &amp; Sewell (2024) 发表在 Journal of the Medical Library
              Association 的论文，作者把清洗后的门禁计数公开在 OSF（osf.io/6utk7，CC BY
              4.0）。场馆是美国东卡罗来纳大学的 Laupus 健康科学图书馆，记录是 Sensource
              门禁设备统计的每小时进/出馆人次。这里只用了进馆人次（Enters），没有使用离馆数值。
              工作日按周一至周五、周末按周六和周日分别汇总，再除以各自天数，得到「平均每天这个小时的进馆人次」。两段时期分别对应论文里周末延长开放前（2018-01-13 至
              2019-01-10）和后（2019-01-11 至 2020-01-11）。原始 CSV 压缩后放在同目录的
              data/ 下，可自行核对。数据覆盖 07:00—23:00，共 17 个小时；门禁计数包含所有进馆的人，无法区分读者和工作人员。
            </p>
          </details>

          <footer className={styles.footer}>
            <span>图书馆门禁数据 · Laupus Health Sciences Library</span>
            <span>Harmon &amp; Sewell (2024) · OSF · CC BY 4.0</span>
          </footer>
        </div>
      </div>
    </article>
  );
}
