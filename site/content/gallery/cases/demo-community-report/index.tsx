import { LiveChart } from '../../../../app/components/LiveChart';
import { reportChartTheme, reportColors } from '../../../../app/gallery/official-example-theme';
import styles from '../../../../app/gallery/official-example.module.css';
import type { GalleryMetadata } from '../../types';

export const metadata = {
  title: '从第一次贡献到持续参与：社区半年观察',
  description:
    '官方报告示例：从新增人数和次月留存两个角度阅读社区变化，并交代统计口径。全部数字为模拟数据。',
  author: { name: 'GPT-Vis 官方示例', url: 'https://github.com/antvis/GPT-Vis' },
  tags: ['demo', '社区', '报告'],
  sources: [{ label: '为本示例编写的模拟社区数据', license: 'CC0-1.0' }],
} satisfies GalleryMetadata;

const entryPaths = ['代码', '文档', '示例'] as const;
const cohorts = [
  {
    month: '1月',
    counts: [
      [90, 40],
      [60, 24],
      [30, 10],
    ],
  },
  {
    month: '2月',
    counts: [
      [100, 48],
      [66, 30],
      [44, 13],
    ],
  },
  {
    month: '3月',
    counts: [
      [105, 53],
      [75, 37],
      [55, 18],
    ],
  },
  {
    month: '4月',
    counts: [
      [118, 65],
      [90, 47],
      [82, 33],
    ],
  },
  {
    month: '5月',
    counts: [
      [133, 77],
      [105, 56],
      [107, 41],
    ],
  },
  {
    month: '6月',
    counts: [
      [148, 87],
      [126, 70],
      [146, 61],
    ],
  },
].flatMap(({ month, counts }) =>
  counts.map(([joined, retained], index) => ({
    month,
    path: entryPaths[index],
    joined,
    retained,
  })),
);
const summarize = (rows: typeof cohorts) =>
  rows.reduce(
    (total, row) => ({
      joined: total.joined + row.joined,
      retained: total.retained + row.retained,
    }),
    { joined: 0, retained: 0 },
  );
const months = [...new Set(cohorts.map(({ month }) => month))].map((month) => ({
  month,
  ...summarize(cohorts.filter((row) => row.month === month)),
}));
const paths = entryPaths.map((path) => ({
  path,
  ...summarize(cohorts.filter((row) => row.path === path)),
}));
const first = months[0];
const last = months[months.length - 1];
const total = summarize(cohorts).joined;
const retention = ({ joined, retained }: ReturnType<typeof summarize>) => (retained / joined) * 100;
const retentionGain = (retention(last) - retention(first)).toFixed(1);
const joinedSeries = months.map(({ month, joined }) => ({ time: month, value: joined }));
const retentionSeries = months.map((row) => ({
  category: row.month,
  value: Number(retention(row).toFixed(1)),
}));
const pathRetention = paths.map((row) => ({
  category: row.path,
  value: Number(retention(row).toFixed(1)),
}));
const exampleJoined = (month: string) =>
  summarize(cohorts.filter((row) => row.month === month && row.path === '示例')).joined;
const exampleGrowth = exampleJoined(last.month) - exampleJoined(first.month);

export default function CommunityReport() {
  return (
    <article className={`${styles.frame} ${styles.report}`} style={reportColors} data-demo-report>
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>社区观察 · 半年刊</span>
          <span>1—6 月 · 模拟数据</span>
        </div>
        <div className={styles.hero}>
          <div>
            <h2>
              增长之后，
              <br />谁<span>留了下来</span>？
            </h2>
            <p>
              第一次贡献只是起点。把六个月的新增和次月留存放在一起，看看参与规模扩大后，有多少人愿意再来一次。
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>次月留存率 · 1 月到 6 月</span>
            <strong>
              +{retentionGain} <small>百分点</small>
            </strong>
            <span>
              {retention(first).toFixed(1)}% → {retention(last).toFixed(1)}%
            </span>
          </div>
        </div>
      </header>

      <div className={styles.body}>
        <dl className={styles.metrics}>
          <div>
            <dt>半年新增贡献者</dt>
            <dd>
              {total.toLocaleString('zh-CN')} <small>人</small>
            </dd>
          </div>
          <div>
            <dt>6 月首次贡献</dt>
            <dd>
              {last.joined} <small>人</small>
            </dd>
          </div>
          <div>
            <dt>其中 7 月再次贡献</dt>
            <dd>
              {last.retained} <small>人</small>
            </dd>
          </div>
        </dl>

        <section className={styles.story} aria-labelledby="report-joined">
          <p className={styles.eyebrow}>01 / 参与规模</p>
          <h3 id="report-joined">每月首次贡献的人数翻了一倍多</h3>
          <p>
            新增人数月月增加，1 月是 {first.joined} 人，6 月达到 {last.joined} 人。
          </p>
          <div className={styles.reportLead}>
            <figure className={styles.chartBox}>
              <figcaption className={styles.chartHead}>
                <span className={styles.seriesKey}>首次贡献人数</span>
                <span>单位：人</span>
              </figcaption>
              <LiveChart
                input={{
                  type: 'line',
                  data: joinedSeries,
                  annotations: [
                    { type: 'point', data: joinedSeries[joinedSeries.length - 1], pulse: false },
                  ],
                }}
                theme={reportChartTheme}
                label={`1 至 6 月首次贡献人数，从 ${first.joined} 人增至 ${last.joined} 人`}
                height={225}
                translateInput={false}
              />
            </figure>
            <aside className={styles.readingNote}>
              <strong>+{exampleGrowth} 位</strong>
              <p>
                6 月以「示例」开启首次贡献的人数比 1 月多 {exampleGrowth} 位，占新增差额的近一半。
              </p>
            </aside>
          </div>
          <figure className={`${styles.chartBox} ${styles.reportFollowup}`}>
            <figcaption className={styles.chartHead}>
              <span>第一份贡献是什么？</span>
              <span>单位：人</span>
            </figcaption>
            <LiveChart
              input={{
                type: 'column',
                stack: true,
                label: false,
                data: cohorts.map(({ month, path, joined }) => ({
                  category: month,
                  group: path,
                  value: joined,
                })),
              }}
              theme={reportChartTheme}
              label="按代码、文档、示例拆分的各月首次贡献人数"
              height={250}
              translateInput={false}
            />
          </figure>
        </section>

        <section className={styles.story} aria-labelledby="report-retention">
          <p className={styles.eyebrow}>02 / 次月留存</p>
          <h3 id="report-retention">到了 6 月，过半新人次月又来贡献</h3>
          <p>
            6 月首次贡献的 {last.joined} 人中，有 {last.retained} 人在 7
            月再次贡献。用比例比较，才能把这批人和规模不同的其他月份放在一起看。
          </p>
          <div className={styles.storyRow}>
            <figure className={styles.chartBox}>
              <figcaption className={styles.chartHead}>
                <span className={styles.seriesKey}>次月留存率</span>
                <span>单位：%</span>
              </figcaption>
              <LiveChart
                input={{
                  type: 'column',
                  label: false,
                  data: retentionSeries,
                  annotations: [
                    {
                      type: 'highlight',
                      data: { category: last.month },
                      style: { dimOpacity: 0.36 },
                    },
                  ],
                }}
                theme={reportChartTheme}
                label={`按首次贡献月份比较次月留存率；6 月为 ${retention(last).toFixed(1)}%`}
                height={245}
                translateInput={false}
              />
            </figure>
            <figure className={styles.chartBox}>
              <figcaption className={styles.chartHead}>
                <span>按首次贡献类型看留存</span>
                <span>1—6 月合计 · %</span>
              </figcaption>
              <LiveChart
                input={{ type: 'bar', label: false, data: pathRetention }}
                theme={reportChartTheme}
                label="按代码、文档、示例比较半年合计的次月留存率"
                height={245}
                translateInput={false}
              />
            </figure>
          </div>
          <aside className={styles.readingNote}>
            <strong>差异不等于因果</strong>
            <p>
              首次贡献是代码的人，次月留存率为 {pathRetention[0].value}%；首次贡献是示例的人为{' '}
              {pathRetention[2].value}%。不能据此认定贡献类型决定了留存。
            </p>
          </aside>
        </section>

        <section className={styles.method} aria-labelledby="report-method">
          <p className={styles.eyebrow}>03 / 统计口径</p>
          <h3 id="report-method">怎么算「再次贡献」？</h3>
          <p>
            以首个合并提交确定首次贡献的月份和类型，排除机器人账号。下一个自然月至少再有一次合并提交，就记为次月留存。按类型合计的留存率用半年留存人数除以半年新增人数，不直接平均月度比率。
          </p>
          <details className={styles.disclosure}>
            <summary>展开模拟原始数据（{cohorts.length} 行）</summary>
            <div className={styles.tableBox}>
              <div
                className={styles.tableScroll}
                role="region"
                aria-label="社区留存数据表"
                tabIndex={0}
              >
                <table aria-label="各月各类型的新增与次月再次贡献人数">
                  <thead>
                    <tr>
                      <th scope="col">月份</th>
                      <th scope="col">类型</th>
                      <th scope="col">新增人数</th>
                      <th scope="col">次月再次贡献</th>
                      <th scope="col">次月留存率</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cohorts.map((row) => (
                      <tr key={`${row.month}-${row.path}`}>
                        <th scope="row">{row.month}</th>
                        <td>{row.path}</td>
                        <td>{row.joined}</td>
                        <td>{row.retained}</td>
                        <td>{retention(row).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </details>
        </section>

        <footer className={styles.footer}>
          <span>GPT-Vis 官方示例 · 社区观察</span>
          <span>模拟数据 · CC0-1.0 · 不代表真实社区表现</span>
        </footer>
      </div>
    </article>
  );
}
