import { LiveChart } from '../../../../app/components/LiveChart';
import { testResults } from './data';
import styles from './PerformanceCapacityShift.module.css';
import { performanceChartTheme, performancePalette } from './theme';

const byPathAndVu = (path: string, vu: number) =>
  testResults.find((result) => result.path === path && result.vu === vu)!;

const number = (value: number, digits = 0) =>
  value.toLocaleString('zh-CN', { maximumFractionDigits: digits, minimumFractionDigits: digits });

const direct50 = byPathAndVu('直连双后端', 50);
const direct300 = byPathAndVu('直连双后端', 300);
const proxy50 = byPathAndVu('Rocky9 Nginx', 50);
const proxy300 = byPathAndVu('Rocky9 Nginx', 300);
const proxyThroughputChange = (((proxy300.rps - proxy50.rps) / proxy50.rps) * 100).toFixed(1);
const directThroughputChange = (((direct300.rps - direct50.rps) / direct50.rps) * 100).toFixed(1);

const throughputSeries = testResults.map(({ path, vu, rps }) => ({
  time: `${vu} VU`,
  value: rps,
  group: path,
}));

const latencySeries = testResults.map(({ path, vu, p95Ms }) => ({
  time: `${vu} VU`,
  value: p95Ms,
  group: path,
}));

export function PerformanceCapacityShift() {
  return (
    <article className={styles.frame}>
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>性能观察 · Cue 混合读压测</span>
          <span>JMeter · 2026.12.11</span>
        </div>

        <div className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>50 → 300 VU · 同一测试计划</p>
            <h2>
              VU 增加六倍，
              <br />
              <span>吞吐几乎没变？</span>
            </h2>
            <p className={styles.dek}>
              Cue 是一个 Java 演出票务与社区平台。本页用同一份 JMeter
              混合读计划测试它的两个后端实例：经 Rocky9 Nginx 的链路 RPS 只增加{' '}
              {proxyThroughputChange}%，P95 却从 13 ms 升到 114 ms；直连链路的变化不同。
            </p>
          </div>

          <aside className={styles.heroStat} aria-label="Nginx 链路吞吐变化">
            <span>Rocky9 Nginx · 50 → 300 VU</span>
            <strong>+{proxyThroughputChange}%</strong>
            <span>吞吐量变化</span>
            <div className={styles.statRule} />
            <b>
              {number(proxy50.rps)} → {number(proxy300.rps)} RPS
            </b>
          </aside>
        </div>
      </header>

      <div className={styles.body}>
        <dl className={styles.metrics}>
          <div>
            <dt>直连双后端 · 300 VU</dt>
            <dd>
              {number(direct300.rps)} <small>RPS</small>
            </dd>
            <span>P95 {direct300.p95Ms} ms</span>
          </div>
          <div>
            <dt>Rocky9 Nginx · 300 VU</dt>
            <dd>
              {number(proxy300.rps)} <small>RPS</small>
            </dd>
            <span>P95 {proxy300.p95Ms} ms</span>
          </div>
          <div>
            <dt>六组混合读测试</dt>
            <dd>
              0 <small>失败</small>
            </dd>
            <span>每档运行 45 秒</span>
          </div>
        </dl>

        <section className={styles.story} aria-labelledby="throughput-heading">
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>01 / 吞吐量</p>
            <span className={styles.unit}>每秒请求数 · RPS</span>
          </div>
          <h3 id="throughput-heading">VU 增加后，请求处理量还在增长吗？</h3>
          <p className={styles.sectionIntro}>
            直连链路从 50 到 300 VU 增长 {directThroughputChange}%；Nginx
            链路的变化较小。两条曲线呈现的是本机这套环境里的结果。
          </p>

          <figure className={styles.chartBox}>
            <figcaption className={styles.chartHead}>
              <span>混合读吞吐量</span>
              <span>同一 JMeter 计划 · 50 / 150 / 300 VU</span>
            </figcaption>
            <LiveChart
              input={{ type: 'line', data: throughputSeries }}
              theme={performanceChartTheme}
              label="比较直连双后端与 Rocky9 Nginx 链路在 50、150、300 VU 下的混合读吞吐量，单位 RPS"
              height={290}
              translateInput={false}
            />
            <div className={styles.legend} aria-label="链路图例">
              <span className={styles.directKey}>直连双后端</span>
              <span className={styles.proxyKey}>Rocky9 Nginx</span>
            </div>
          </figure>
        </section>

        <section className={styles.story} aria-labelledby="latency-heading">
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>02 / 尾延迟</p>
            <span className={styles.unit}>第 95 百分位 · 毫秒</span>
          </div>
          <h3 id="latency-heading">RPS 接近持平时，P95 仍在上升</h3>
          <p className={styles.sectionIntro}>
            Nginx 链路 P95 从 13 ms 增至 114 ms；直连链路则从 11 ms 增至 56
            ms。零失败说明请求完成了，但不代表高负载下的等待成本没有增加。
          </p>

          <div className={styles.detailGrid}>
            <figure className={styles.chartBox}>
              <figcaption className={styles.chartHead}>
                <span>P95 响应时间</span>
                <span>越低表示尾部请求等待越短</span>
              </figcaption>
              <LiveChart
                input={{ type: 'line', data: latencySeries }}
                theme={performanceChartTheme}
                label="比较两条链路在 50、150、300 VU 下的 P95 响应时间，单位毫秒"
                height={260}
                translateInput={false}
              />
              <div className={styles.legend} aria-label="链路图例">
                <span className={styles.directKey}>直连双后端</span>
                <span className={styles.proxyKey}>Rocky9 Nginx</span>
              </div>
            </figure>

            <aside className={styles.readingNote}>
              <span className={styles.noteMark}>观察</span>
              <strong>“零失败”与“体验稳定”是两回事</strong>
              <p>
                六个场景都没有请求错误，但 300 VU 下 Nginx 链路 P95 是 50 VU 时的约{' '}
                {(proxy300.p95Ms / proxy50.p95Ms).toFixed(1)}{' '}
                倍。只看错误数或平均吞吐，容易漏掉尾部等待的变化。
              </p>
              <div className={styles.noteFoot}>本轮观测 · 不代表生产容量结论</div>
            </aside>
          </div>
        </section>

        <section className={styles.method} aria-labelledby="data-heading">
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>03 / 完整数据</p>
            <span className={styles.unit}>样本数、吞吐、P95 与错误数</span>
          </div>
          <h3 id="data-heading">六个测试档位</h3>
          <div className={styles.tableBox}>
            <div className={styles.tableScroll} role="region" aria-label="压测明细" tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">请求链路</th>
                    <th scope="col">VU</th>
                    <th scope="col">请求样本</th>
                    <th scope="col">RPS</th>
                    <th scope="col">P95</th>
                    <th scope="col">失败数</th>
                  </tr>
                </thead>
                <tbody>
                  {testResults.map((result) => (
                    <tr key={`${result.path}-${result.vu}`}>
                      <th scope="row">{result.path}</th>
                      <td>{result.vu}</td>
                      <td>{number(result.samples)}</td>
                      <td>{number(result.rps, 2)}</td>
                      <td>{result.p95Ms} ms</td>
                      <td>{result.errors}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <details className={styles.methodDetails}>
          <summary>测试条件与结果边界</summary>
          <div className={styles.methodCopy}>
            <p>
              JMeter 5.6.3 / Java 17 在 Windows 开发机发压；两轮使用相同混合读计划、5 秒
              ramp-up、每档运行 45 秒，并在两轮之间恢复测试数据。直连组请求两个后端实例；Nginx
              组通过 Rocky9 虚拟机中的 Nginx 转发到这两个实例。虚拟机配置为 4 vCPU、约 2.7 GiB
              内存。
            </p>
            <p>
              两条路径的网络与虚拟机资源条件不同，因此这些数据不能单独证明差异由 Nginx
              软件造成。它们来自单台开发机和一台虚拟机，也不能当作生产容量承诺；要定位瓶颈，还需结合
              CPU、网络、连接池和服务端监控继续验证。
            </p>
          </div>
        </details>

        <footer className={styles.footer}>
          <span>Cue 项目自采 JMeter 数据 · 2026.12.11</span>
          <span>
            直连吞吐 50→300 VU：+{directThroughputChange}% · Nginx：+{proxyThroughputChange}%
          </span>
        </footer>
      </div>

      <span
        className={styles.colorMarker}
        style={{ background: performancePalette.signal }}
        aria-hidden="true"
      />
    </article>
  );
}
