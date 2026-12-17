import { LiveChart } from '../../../../app/components/LiveChart';
import type { GalleryMetadata } from '../../types';
import {
  comparisonData,
  weekdayEvening,
  weekdayMorning,
  weekdayPeak,
  weekdaySeries,
  weekdayTotal,
  weekendPeak,
  weekendSeries,
  weekendTotal,
} from './data';
import { reportChartTheme, reportColors } from './theme';
import styles from '../../../../app/gallery/official-example.module.css';

export const metadata = {
  title: '图书馆的一日人流：工作日与周末的高峰有什么不同？',
  description:
    '一天中图书馆入馆人次在哪些时段出现高峰？工作日与周末的峰值时间和全天分布有什么差异？用分时数据把两种节奏放在一起比较。',
  author: { name: 'Eureka886', url: 'https://github.com/Eureka886' },
  tags: ['校园与学习', '图书馆', '时间分布', '叙事报告'],
  sources: [
    {
      label: '模拟数据：根据典型高校图书馆开放时间（08:00—22:00）与使用模式生成，非真实到馆记录',
    },
  ],
} satisfies GalleryMetadata;

export default function LibraryUsageReport() {
  return (
    <article className={`${styles.frame} ${styles.report}`} style={reportColors} data-demo-report>
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>校园观察 · 图书馆一日</span>
          <span>08:00—22:00 · 模拟数据</span>
        </div>
        <div className={styles.hero}>
          <div>
            <h2>
              同一座图书馆，
              <br />
              两种<span>高峰节奏</span>
            </h2>
            <p>
              把一天拆成 14 个小时段，分别看工作日和周末的入馆人次。峰值出现在几点、曲线怎么起伏，两种日子并不一样。
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>晚间峰值 · 工作日 → 周末</span>
            <strong>
              {weekdayPeak.hour}:00 <small>→</small> {weekendPeak.hour}:00
            </strong>
            <span>工作日更集中于晚间，周末峰值更晚且有午后铺垫</span>
          </div>
        </div>
      </header>

      <div className={styles.body}>
        <dl className={styles.metrics}>
          <div>
            <dt>工作日全日入馆</dt>
            <dd>
              {weekdayTotal.toLocaleString('zh-CN')} <small>人次</small>
            </dd>
          </div>
          <div>
            <dt>周末全日入馆</dt>
            <dd>
              {weekendTotal.toLocaleString('zh-CN')} <small>人次</small>
            </dd>
          </div>
          <div>
            <dt>工作日峰值时段</dt>
            <dd>
              {weekdayPeak.hour}:00 <small>{weekdayPeak.weekday} 人次</small>
            </dd>
          </div>
        </dl>

        <section className={styles.story} aria-labelledby="library-rhythm">
          <p className={styles.eyebrow}>01 / 一天的形状</p>
          <h3 id="library-rhythm">工作日是双峰，周末是一条后移的长坡</h3>
          <p>
            工作日清晨开馆后很快迎来上午高峰（{weekdayMorning.hour}:00，{weekdayMorning.weekday}{' '}
            人次），午后回落，到 {weekdayEvening.hour}:00 再冲上全天最高点。周末则从午后逐步爬升，晚间达到峰值。
          </p>
          <div className={styles.storyRow}>
            <figure className={styles.chartBox}>
              <figcaption className={styles.chartHead}>
                <span className={styles.seriesKey}>工作日入馆人次</span>
                <span>单位：人次 / 小时</span>
              </figcaption>
              <LiveChart
                input={{
                  type: 'line',
                  data: weekdaySeries,
                  annotations: [
                    { type: 'point', data: weekdaySeries[11], pulse: false },
                  ],
                }}
                theme={reportChartTheme}
                label="工作日每小时入馆人次，上午 10 点与晚间 19 点出现双峰"
                height={240}
                translateInput={false}
              />
            </figure>
            <figure className={styles.chartBox}>
              <figcaption className={styles.chartHead}>
                <span className={styles.seriesKey}>周末入馆人次</span>
                <span>单位：人次 / 小时</span>
              </figcaption>
              <LiveChart
                input={{
                  type: 'line',
                  data: weekendSeries,
                  annotations: [
                    { type: 'point', data: weekendSeries[11], pulse: false },
                  ],
                }}
                theme={reportChartTheme}
                label="周末每小时入馆人次，午后逐步爬升、19 点达到峰值"
                height={240}
                translateInput={false}
              />
            </figure>
          </div>
          <aside className={styles.readingNote}>
            <strong>峰值时段相近，来由不同</strong>
            <p>
              两类日子的最高点都在 19:00 前后，但工作日靠晚间自习集中涌入，周末则把人分散在 14:00—19:00 的更长区间。
            </p>
          </aside>
        </section>

        <section className={styles.story} aria-labelledby="library-compare">
          <p className={styles.eyebrow}>02 / 关键时段对照</p>
          <h3 id="library-compare">同一时刻，工作日与周末谁更热闹？</h3>
          <p>
            选四个有代表性的时段并排比较。上午 10:00 工作日远高于周末，而 15:00、19:00 周末反超，差异随时间翻转。
          </p>
          <figure className={styles.chartBox}>
            <figcaption className={styles.chartHead}>
              <span>工作日 vs 周末 · 分时段入馆</span>
              <span>单位：人次</span>
            </figcaption>
            <LiveChart
              input={{
                type: 'column',
                stack: false,
                label: false,
                data: comparisonData,
              }}
              theme={reportChartTheme}
              label="上午、下午、晚间、闭馆前四个时段的工作日与周末入馆人次对比"
              height={260}
              translateInput={false}
            />
          </figure>
          <aside className={styles.readingNote}>
            <strong>规律</strong>
            <p>
              工作日的优势在「上午与闭馆冲刺」，周末的优势在「下午到晚上的整块时间」。排班与开放安排可据此错峰。
            </p>
          </aside>
        </section>

        <section className={styles.method} aria-labelledby="library-method">
          <p className={styles.eyebrow}>03 / 数据说明</p>
          <h3 id="library-method">这份数据怎么来的？</h3>
          <p>
            以某高校图书馆 08:00—22:00 的开放时间为背景，按小时模拟入馆人次：工作日设置「开馆 + 晚自习」双峰，周末设置为午后到晚间的单一高峰。全部数值保存在同目录的 data.ts 中，仅用于演示图表叙事，不代表任何真实图书馆的到馆记录。
          </p>
        </section>

        <footer className={styles.footer}>
          <span>校园观察 · 图书馆的一日人流</span>
          <span>模拟数据 · 非真实到馆记录</span>
        </footer>
      </div>
    </article>
  );
}
