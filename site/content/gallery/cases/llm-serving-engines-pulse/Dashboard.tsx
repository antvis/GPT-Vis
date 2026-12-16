'use client';

import { useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import styles from '../../../../app/gallery/official-example.module.css';
import { cn } from '../../../../app/lib/cn';
import {
  SNAPSHOT_DATE,
  engineProfiles,
  engines,
  forkRate,
  issueDensityPer100Stars,
  monthlyReleases,
  months,
} from './data';
import { pulseChartTheme, pulseColors } from './theme';

const fmtInt = (value: number) => value.toLocaleString('zh-CN');
const toWan = (value: number) => Number((value / 10000).toFixed(2));

const engineOptions = [
  { value: 'all', label: '全部四大引擎' },
  ...engines.map((name) => ({ value: name, label: name })),
];

const windowOptions = [
  { value: '11', label: '2026 年 1—11 月（11 个月）' },
  { value: '6', label: '近 6 个月（6—11 月）' },
];

export default function LlmServingEnginesDashboard() {
  const [selectedEngine, setSelectedEngine] = useState('all');
  const [windowMonths, setWindowMonths] = useState('11');

  const count = Number(windowMonths);
  const startIdx = months.length - count;
  const activeMonths = months.slice(startIdx);
  const scopeLabel = selectedEngine === 'all' ? '全部四大引擎' : selectedEngine;

  const periodReleases = monthlyReleases.filter((row) => row.monthIndex >= startIdx);
  const scopedReleases = periodReleases.filter(
    (row) => selectedEngine === 'all' || row.engine === selectedEngine,
  );
  const scopedProfiles = engineProfiles.filter(
    (profile) => selectedEngine === 'all' || profile.name === selectedEngine,
  );

  const totalStars = scopedProfiles.reduce((acc, p) => acc + p.stars, 0);
  const totalForks = scopedProfiles.reduce((acc, p) => acc + p.forks, 0);
  const totalOpenIssues = scopedProfiles.reduce((acc, p) => acc + p.openIssues, 0);
  const totalReleases = scopedReleases.reduce((acc, r) => acc + r.releases, 0);
  const avgMonthlyReleases = totalReleases / count;
  const avgIssueDensity = (totalOpenIssues / totalStars) * 100;

  const monthlySeries = activeMonths.map((month) => {
    const value = scopedReleases
      .filter((row) => row.month === month)
      .reduce((acc, row) => acc + row.releases, 0);
    return { time: month.slice(5) + '月', value };
  });

  const peakMonth = monthlySeries.reduce(
    (best, cur) => (cur.value > best.value ? cur : best),
    monthlySeries[0],
  );

  const releaseComparison = engineProfiles
    .map((profile) => {
      const releases = periodReleases
        .filter((row) => row.engine === profile.name)
        .reduce((acc, row) => acc + row.releases, 0);
      return {
        ...profile,
        releases,
        avgPerMonth: releases / count,
        forkPct: forkRate(profile),
        issuePct: issueDensityPer100Stars(profile),
      };
    })
    .sort((a, b) => b.releases - a.releases);

  const fullWindowReleases = releaseComparison.reduce((acc, row) => acc + row.releases, 0);
  const focusRow =
    selectedEngine === 'all'
      ? releaseComparison[0]
      : releaseComparison.find((row) => row.name === selectedEngine) || releaseComparison[0];
  const focusReleaseShare = ((focusRow.releases / fullWindowReleases) * 100).toFixed(1);

  const detailRows = releaseComparison.filter(
    (row) => selectedEngine === 'all' || row.name === selectedEngine,
  );

  const highlightAnnotation =
    selectedEngine === 'all'
      ? []
      : [
          {
            type: 'highlight' as const,
            data: { category: selectedEngine },
            style: { dimOpacity: 0.28 },
          },
        ];

  return (
    <article
      className={cn(styles.frame, styles.dashboard)}
      style={pulseColors}
      data-llm-serving-dashboard
    >
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>开源基础设施 / 大模型推理引擎监测</span>
          <span>GitHub 公开快照 · {SNAPSHOT_DATE}</span>
        </div>
        <div className={styles.hero}>
          <div>
            <h2>四大开源大模型推理引擎演进驾驶舱</h2>
            <p>
              对比 Ollama、vLLM、SGLang 与 TensorRT-LLM 在 2026 年的发版节奏、社区规模与工程协作密度。切换单个引擎时，保留四方全景参照。
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>
              {activeMonths[0]}—{activeMonths[activeMonths.length - 1]} 累计发版 · {scopeLabel}
            </span>
            <strong>
              {totalReleases} <small>次 Release</small>
            </strong>
            <span>月均 {avgMonthlyReleases.toFixed(1)} 次 · 峰值 {peakMonth.time}（{peakMonth.value} 次）</span>
          </div>
        </div>
      </header>

      <div className={styles.dashboardLayout}>
        <aside className={styles.controls} aria-label="筛选范围">
          <p className={styles.controlLabel}>观察维度</p>
          <div className={styles.filters} role="group" aria-label="引擎与时间窗口筛选">
            <div className={styles.filter}>
              <label htmlFor="llm-engine-filter">推理引擎</label>
              <select
                id="llm-engine-filter"
                value={selectedEngine}
                onChange={(event) => setSelectedEngine(event.target.value)}
              >
                {engineOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.filter}>
              <label htmlFor="llm-window-filter">统计窗口</label>
              <select
                id="llm-window-filter"
                value={windowMonths}
                onChange={(event) => setWindowMonths(event.target.value)}
              >
                {windowOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.controlSummary}>
            <p className={styles.muted} role="status">
              {scopeLabel} · {activeMonths[0]} 至 {activeMonths[activeMonths.length - 1]} · {scopedReleases.length} 条月度记录
            </p>
            <button
              type="button"
              className={styles.reset}
              disabled={selectedEngine === 'all' && windowMonths === '11'}
              onClick={() => {
                setSelectedEngine('all');
                setWindowMonths('11');
              }}
            >
              重置筛选
            </button>
          </div>
        </aside>

        <div className={styles.body}>
          <dl className={cn(styles.metrics, styles.dashboardMetrics)}>
            <div>
              <dt>累计 GitHub Stars</dt>
              <dd>{toWan(totalStars).toFixed(2)} 万</dd>
            </div>
            <div>
              <dt>累计 Forks</dt>
              <dd>{fmtInt(totalForks)}</dd>
            </div>
            <div>
              <dt>活跃 Open Issues</dt>
              <dd>{fmtInt(totalOpenIssues)}</dd>
            </div>
            <div>
              <dt>每百 Star 议题密度</dt>
              <dd>{avgIssueDensity.toFixed(2)}</dd>
            </div>
          </dl>

          <div className={styles.chartRow}>
            <section className={styles.chartBox} aria-labelledby="llm-release-trend">
              <div className={styles.chartHead}>
                <h3 id="llm-release-trend">
                  <span aria-hidden="true">01</span>月度发版节奏
                </h3>
                <p>{scopeLabel} · 次 / 月</p>
              </div>
              <LiveChart
                input={{
                  type: 'line',
                  data: monthlySeries,
                  annotations: [{ type: 'point', data: peakMonth, pulse: false }],
                }}
                theme={pulseChartTheme}
                label={`${scopeLabel}在 ${activeMonths[0]} 至 ${activeMonths[activeMonths.length - 1]} 的月度发版次数趋势`}
                height={224}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="llm-release-compare">
              <div className={styles.chartHead}>
                <h3 id="llm-release-compare">
                  <span aria-hidden="true">02</span>同期累计发版对照
                </h3>
                <p>{selectedEngine === 'all' ? '四引擎全览' : `高亮 ${selectedEngine}`} · 次</p>
              </div>
              <LiveChart
                input={{
                  type: 'bar',
                  label: false,
                  data: releaseComparison.map((row) => ({
                    category: row.name,
                    value: row.releases,
                  })),
                  annotations: highlightAnnotation,
                }}
                theme={pulseChartTheme}
                label={`同期四大推理引擎累计发版次数对比${selectedEngine === 'all' ? '' : `，突出显示 ${selectedEngine}`}`}
                height={224}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="llm-stars-compare">
              <div className={styles.chartHead}>
                <h3 id="llm-stars-compare">
                  <span aria-hidden="true">03</span>社区关注度（Stars）
                </h3>
                <p>万 Stars · 截至 {SNAPSHOT_DATE}</p>
              </div>
              <LiveChart
                input={{
                  type: 'column',
                  label: false,
                  data: [...engineProfiles]
                    .sort((a, b) => b.stars - a.stars)
                    .map((row) => ({
                      category: row.name,
                      value: toWan(row.stars),
                    })),
                  annotations: highlightAnnotation,
                }}
                theme={pulseChartTheme}
                label="四大开源推理引擎 GitHub Stars 规模对比，单位万"
                height={216}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="llm-density-compare">
              <div className={styles.chartHead}>
                <h3 id="llm-density-compare">
                  <span aria-hidden="true">04</span>工程协作压力（Open Issues / 百 Star）
                </h3>
                <p>衡量生产端问题反馈密度</p>
              </div>
              <LiveChart
                input={{
                  type: 'bar',
                  label: false,
                  data: [...engineProfiles]
                    .sort((a, b) => issueDensityPer100Stars(b) - issueDensityPer100Stars(a))
                    .map((row) => ({
                      category: row.name,
                      value: Number(issueDensityPer100Stars(row).toFixed(2)),
                    })),
                  annotations: highlightAnnotation,
                }}
                theme={pulseChartTheme}
                label="四大推理引擎每百 Star 对应的活跃 Open Issues 数量对比"
                height={216}
                translateInput={false}
              />
            </section>
          </div>

          <aside className={styles.readingNote}>
            <strong>
              {selectedEngine === 'all'
                ? '核心洞察：消费级普及度 vs 生产级协作密度的显著分化'
                : `${focusRow.name} 的定位与节奏特征`}
            </strong>
            <p>
              {selectedEngine === 'all'
                ? `Ollama 贡献了同期 ${focusReleaseShare}% 的版本发布（${focusRow.releases} 次）并以 19.04 万 Star 领跑普及度，但每百 Star 仅对应 2.74 条 Open Issues；而面向数据中心部署的 SGLang（22.51 条/百 Star，29.2% Fork 率）与 vLLM（12.94 条/百 Star，2.63 万 Forks）展现出高出 4–8 倍的深度工程协作与问题排查密度。`
                : `${focusRow.name}（${focusRow.positioning}）同期发布 ${focusRow.releases} 个版本（占四方总发版的 ${focusReleaseShare}%，月均 ${focusRow.avgPerMonth.toFixed(1)} 次），Fork/Star 比为 ${focusRow.forkPct.toFixed(1)}%，每百 Star 对应 ${focusRow.issuePct.toFixed(2)} 条活跃议题。`}
            </p>
          </aside>

          <section className={styles.tableBox} aria-labelledby="llm-detail-table">
            <header className={styles.tableTitle}>
              <h3 id="llm-detail-table">推理引擎生态指标明细</h3>
              <p className={styles.muted}>
                {scopeLabel} · {activeMonths[0]}—{activeMonths[activeMonths.length - 1]} · GitHub REST API 实测快照
              </p>
            </header>
            <div
              className={styles.tableScroll}
              role="region"
              aria-label="推理引擎生态指标明细表"
              tabIndex={0}
            >
              <table aria-labelledby="llm-detail-table">
                <thead>
                  <tr>
                    <th scope="col">引擎</th>
                    <th scope="col">定位</th>
                    <th scope="col">Stars</th>
                    <th scope="col">Forks（占比）</th>
                    <th scope="col">Open Issues</th>
                    <th scope="col">窗口发版</th>
                  </tr>
                </thead>
                <tbody>
                  {detailRows.map((row) => (
                    <tr key={row.name}>
                      <th scope="row">{row.name}</th>
                      <td>{row.positioning}</td>
                      <td>{fmtInt(row.stars)}</td>
                      <td>
                        {fmtInt(row.forks)}（{row.forkPct.toFixed(1)}%）
                      </td>
                      <td>{fmtInt(row.openIssues)}</td>
                      <td>{row.releases} 次</td>
                    </tr>
                  ))}
                </tbody>
                {selectedEngine === 'all' && (
                  <tfoot>
                    <tr>
                      <th scope="row">四引擎合计</th>
                      <td>涵盖本地部署与数据中心推理</td>
                      <td>{fmtInt(totalStars)}</td>
                      <td>
                        {fmtInt(totalForks)}（{((totalForks / totalStars) * 100).toFixed(1)}%）
                      </td>
                      <td>{fmtInt(totalOpenIssues)}</td>
                      <td>{totalReleases} 次</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </section>

          <details className={styles.disclosure}>
            <summary>数据来源与统计口径说明</summary>
            <p>
              仓库基础指标（Stars、Forks、Open Issues）与 2026 年 1—11 月（11 个完整自然月，剔除尚未结束的 12 月以保证月度可比性）GitHub Releases 发布次数均采集自 GitHub 官方 REST API（快照时间 {SNAPSHOT_DATE}）。由于 GitHub API 的 open_issues_count 包含未关闭的 Pull Requests，本驾驶舱将其定义为“活跃工程议题负载”，用以横向刻画社区协作压力。
            </p>
          </details>

          <footer className={styles.footer}>
            <span>GPT-Vis Gallery · 开源大模型推理引擎监测</span>
            <span>数据快照：{SNAPSHOT_DATE} · GitHub Public API</span>
          </footer>
        </div>
      </div>
    </article>
  );
}
