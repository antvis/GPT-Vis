'use client';

import { LiveChart } from '../../../../app/components/LiveChart';
import styles from '../../../../app/gallery/official-example.module.css';
import { cn } from '../../../../app/lib/cn';
import localStyles from './Dashboard.module.css';
import { firstRecord, latestRecord, oilRecords, SOURCE_NOTE } from './data';
import { oilChartTheme, oilColors } from './theme';

const fmtNumber = (value: number) => value.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
const fmtPct = (value: number) => `${value.toFixed(2)}%`;

export default function CrudeOilDashboard() {
  const productionConsumption = oilRecords.flatMap((row) => [
    { time: String(row.year), value: row.production, group: '产量' },
    { time: String(row.year), value: row.apparentConsumption, group: '表观消费量' },
  ]);
  const netImports = oilRecords.map((row) => ({
    category: String(row.year),
    value: row.netImports,
  }));
  const sufficiency = oilRecords.flatMap((row) => [
    { time: String(row.year), value: row.selfSufficiencyPct, group: '自给率' },
    { time: String(row.year), value: row.importDependencePct, group: '对外依存度' },
  ]);

  const productionGrowth = ((latestRecord.production / firstRecord.production - 1) * 100).toFixed(
    1,
  );
  const consumptionGrowth = (
    (latestRecord.apparentConsumption / firstRecord.apparentConsumption - 1) *
    100
  ).toFixed(1);
  const dependenceRise = (
    latestRecord.importDependencePct - firstRecord.importDependencePct
  ).toFixed(2);
  const peakDependence = Math.max(...oilRecords.map((row) => row.importDependencePct));
  const peakYear = oilRecords.find((row) => row.importDependencePct === peakDependence)!.year;

  return (
    <article
      className={cn(styles.frame, styles.dashboard)}
      style={oilColors}
      data-china-crude-oil-dashboard
    >
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>能源安全 / 原油供需监测</span>
          <span>2016—2025 · 万吨 · 国家统计局等公开数据</span>
        </div>
        <div className={styles.hero}>
          <div>
            <h2>中国原油供需驾驶舱</h2>
            <p>
              对比 2016—2025 年中国原油生产量与表观消费量的走势，拆解产消缺口与净进口，
              观察自给率与对外依存度的变化。国内产量增长有限，消费缺口持续由进口填补。
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>2025 年对外依存度</span>
            <strong>
              {fmtPct(latestRecord.importDependencePct).replace('%', '')}
              <small>%</small>
            </strong>
            <span>较 2016 年上升 {dependenceRise} 个百分点</span>
          </div>
        </div>
      </header>

      <div className={styles.body}>
        <dl className={cn(styles.metrics, styles.dashboardMetrics)}>
          <div>
            <dt>原油产量（2025）</dt>
            <dd>{fmtNumber(latestRecord.production)} 万吨</dd>
          </div>
          <div>
            <dt>表观消费量（2025）</dt>
            <dd>{fmtNumber(latestRecord.apparentConsumption)} 万吨</dd>
          </div>
          <div>
            <dt>净进口量（2025）</dt>
            <dd>{fmtNumber(latestRecord.netImports)} 万吨</dd>
          </div>
          <div>
            <dt>对外依存度（2025）</dt>
            <dd>{fmtPct(latestRecord.importDependencePct)}</dd>
          </div>
        </dl>

        <div className={styles.chartRow}>
          <section className={cn(styles.chartBox, localStyles.spanTwo)} aria-labelledby="oil-trend">
            <div className={styles.chartHead}>
              <h3 id="oil-trend">
                <span aria-hidden="true">01</span>产量与表观消费量
              </h3>
              <p>万吨 · 2016—2025</p>
            </div>
            <LiveChart
              input={{
                type: 'line',
                data: productionConsumption,
              }}
              theme={oilChartTheme}
              label="2016—2025 年中国原油产量与表观消费量趋势，单位万吨"
              height={240}
              translateInput={false}
            />
          </section>

          <section className={styles.chartBox} aria-labelledby="oil-net-imports">
            <div className={styles.chartHead}>
              <h3 id="oil-net-imports">
                <span aria-hidden="true">02</span>净进口量
              </h3>
              <p>万吨 · 进口量减出口量</p>
            </div>
            <LiveChart
              input={{
                type: 'column',
                label: false,
                data: netImports,
              }}
              theme={oilChartTheme}
              label="2016—2025 年中国原油净进口量，单位万吨"
              height={240}
              translateInput={false}
            />
          </section>

          <section className={styles.chartBox} aria-labelledby="oil-sufficiency">
            <div className={styles.chartHead}>
              <h3 id="oil-sufficiency">
                <span aria-hidden="true">03</span>自给率与对外依存度
              </h3>
              <p>% · 两者合计 100%</p>
            </div>
            <LiveChart
              input={{
                type: 'area',
                stack: true,
                data: sufficiency,
              }}
              theme={oilChartTheme}
              label="2016—2025 年中国原油自给率与对外依存度变化，单位百分比"
              height={240}
              translateInput={false}
            />
          </section>
        </div>

        <aside className={styles.readingNote}>
          <strong>国内增产追不上消费，缺口靠进口填补</strong>
          <p>
            十年间国内产量增长 {productionGrowth}%，表观消费量增长 {consumptionGrowth}
            %，产消缺口由 {fmtNumber(firstRecord.netImports)} 万吨扩大到{' '}
            {fmtNumber(latestRecord.netImports)} 万吨。自给率从{' '}
            {fmtPct(firstRecord.selfSufficiencyPct)}
            降至 {fmtPct(latestRecord.selfSufficiencyPct)}，对外依存度升至{' '}
            {fmtPct(latestRecord.importDependencePct)}（{peakYear} 年曾达 {fmtPct(peakDependence)}{' '}
            峰值）。
          </p>
        </aside>

        <section className={styles.tableBox} aria-labelledby="oil-detail">
          <header className={styles.tableTitle}>
            <h3 id="oil-detail">年度明细</h3>
            <p className={styles.muted}>2016—2025 · 单位万吨，自给率与依存度单位为 %</p>
          </header>
          <div
            className={styles.tableScroll}
            role="region"
            aria-label="年度原油供需明细表"
            tabIndex={0}
          >
            <table aria-labelledby="oil-detail">
              <thead>
                <tr>
                  <th scope="col">年份</th>
                  <th scope="col">产量</th>
                  <th scope="col">进口量</th>
                  <th scope="col">出口量</th>
                  <th scope="col">净进口量</th>
                  <th scope="col">表观消费量</th>
                  <th scope="col">自给率</th>
                  <th scope="col">对外依存度</th>
                </tr>
              </thead>
              <tbody>
                {oilRecords.map((row) => (
                  <tr key={row.year}>
                    <th scope="row">{row.year}</th>
                    <td>{fmtNumber(row.production)}</td>
                    <td>{fmtNumber(row.imports)}</td>
                    <td>{fmtNumber(row.exports)}</td>
                    <td>{fmtNumber(row.netImports)}</td>
                    <td>{fmtNumber(row.apparentConsumption)}</td>
                    <td>{fmtPct(row.selfSufficiencyPct)}</td>
                    <td>{fmtPct(row.importDependencePct)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <details className={styles.disclosure}>
          <summary>数据与指标口径</summary>
          <p>
            研究对象为中国国内原油，时间范围为 2016—2025
            年，数量单位统一为万吨。原油产量为国内原油年度生产量； 净进口量 = 进口量 −
            出口量；表观消费量 = 国内原油产量 + 净进口量；自给率 = 产量 ÷ 表观消费量 ×
            100%；对外依存度 = 100% − 自给率。{SOURCE_NOTE}
          </p>
        </details>

        <footer className={styles.footer}>
          <span>GPT-Vis · 中国原油供需驾驶舱</span>
          <span>公开数据 · 来源见作品 README</span>
        </footer>
      </div>
    </article>
  );
}
