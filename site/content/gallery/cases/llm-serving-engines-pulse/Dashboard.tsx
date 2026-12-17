'use client';

import { useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import styles from '../../../../app/gallery/official-example.module.css';
import { cn } from '../../../../app/lib/cn';
import localStyles from './Dashboard.module.css';
import {
  RELEASE_TIMEZONE,
  RELEASE_TIME_FIELD,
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
const fmtWan = (value: number) => (value / 10000).toFixed(2);
const toWanNumber = (value: number) => Number(fmtWan(value));
const fmtMonthShort = (month: string) => `${Number(month.slice(5))}月`;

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
  const windowLabel = `${activeMonths[0]}—${activeMonths[activeMonths.length - 1]}`;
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
  const totalPrereleases = scopedReleases.reduce((acc, r) => acc + r.prereleases, 0);
  const avgMonthlyReleases = totalReleases / count;
  const avgOpenPer100Stars = (totalOpenIssues / totalStars) * 100;

  const monthlySeries = activeMonths.map((month) => {
    const value = scopedReleases
      .filter((row) => row.month === month)
      .reduce((acc, row) => acc + row.releases, 0);
    return { time: fmtMonthShort(month), value };
  });

  const peakValue = Math.max(...monthlySeries.map((item) => item.value));
  const peakMonths = monthlySeries.filter((item) => item.value === peakValue);
  const peakLabel = peakMonths.map((item) => item.time).join('、');

  const releaseComparison = engineProfiles
    .map((profile) => {
      const rows = periodReleases.filter((row) => row.engine === profile.name);
      const releases = rows.reduce((acc, row) => acc + row.releases, 0);
      const prereleases = rows.reduce((acc, row) => acc + row.prereleases, 0);
      return {
        ...profile,
        releases,
        stableReleases: releases - prereleases,
        prereleases,
        avgPerMonth: releases / count,
        forkPct: forkRate(profile),
        openPer100Stars: issueDensityPer100Stars(profile),
      };
    })
    .sort((a, b) => b.releases - a.releases);

  const fullWindowReleases = releaseComparison.reduce((acc, row) => acc + row.releases, 0);
  const focusRow =
    selectedEngine === 'all'
      ? releaseComparison[0]
      : releaseComparison.find((row) => row.name === selectedEngine) || releaseComparison[0];
  const focusReleaseShare = ((focusRow.releases / fullWindowReleases) * 100).toFixed(1);

  const ollamaRow = releaseComparison.find((row) => row.name === 'Ollama')!;
  const vllmRow = releaseComparison.find((row) => row.name === 'vLLM')!;
  const sglangRow = releaseComparison.find((row) => row.name === 'SGLang')!;
  const trtRow = releaseComparison.find((row) => row.name === 'TensorRT-LLM')!;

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
              对比 Ollama、vLLM、SGLang 与 TensorRT-LLM 在 2026 年 1—11 月的 GitHub Release
              节奏（含预发布/RC），以及 {SNAPSHOT_DATE} 快照中的 Stars 与开放 Issue/PR
              存量。切换单个引擎时，保留四方全景参照。
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>
              {windowLabel} 累计 Release · {scopeLabel}
            </span>
            <strong>
              {fmtInt(totalReleases)} <small>条 Release</small>
            </strong>
            <span>
              月均 {avgMonthlyReleases.toFixed(1)} 条 ·{' '}
              {peakMonths.length > 1 ? '并列峰值' : '峰值'} {peakLabel}（{peakValue} 条）
            </span>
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
              <label htmlFor="llm-window-filter">发版统计窗口</label>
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
              {scopeLabel} · {windowLabel} · {scopedReleases.length} 条月度记录
            </p>
            <p className={localStyles.filterHint}>
              月份窗口仅筛选发版统计；Stars、Forks 与开放 Issue/PR 均为 {SNAPSHOT_DATE} 固定快照。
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
              <dt>Stars（12-16 快照）</dt>
              <dd>{fmtWan(totalStars)} 万</dd>
            </div>
            <div>
              <dt>Forks（12-16 快照）</dt>
              <dd>{fmtInt(totalForks)}</dd>
            </div>
            <div>
              <dt>开放 Issue 与 PR</dt>
              <dd>{fmtInt(totalOpenIssues)}</dd>
            </div>
            <div>
              <dt>每百 Star 开放数</dt>
              <dd>{avgOpenPer100Stars.toFixed(2)}</dd>
            </div>
          </dl>

          <div className={styles.chartRow}>
            <section className={styles.chartBox} aria-labelledby="llm-release-trend">
              <div className={styles.chartHead}>
                <h3 id="llm-release-trend">
                  <span aria-hidden="true">01</span>月度发版节奏
                </h3>
                <p>{scopeLabel} · 条 / 月（含预发布）</p>
              </div>
              <LiveChart
                input={{
                  type: 'line',
                  data: monthlySeries,
                  annotations: peakMonths.map((item) => ({
                    type: 'point' as const,
                    data: item,
                    pulse: false,
                  })),
                }}
                theme={pulseChartTheme}
                label={`${scopeLabel}在 ${windowLabel} 的月度 GitHub Release 数量趋势（含预发布）`}
                height={224}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="llm-release-compare">
              <div className={styles.chartHead}>
                <h3 id="llm-release-compare">
                  <span aria-hidden="true">02</span>同期累计发版对照
                </h3>
                <p>
                  {selectedEngine === 'all' ? '四引擎全览' : `高亮 ${selectedEngine}`} ·
                  条（含预发布）
                </p>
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
                label={`同期四大推理引擎累计 GitHub Release 数量对比${selectedEngine === 'all' ? '' : `，突出显示 ${selectedEngine}`}`}
                height={224}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="llm-stars-compare">
              <div className={styles.chartHead}>
                <h3 id="llm-stars-compare">
                  <span aria-hidden="true">03</span>社区关注度（Stars）
                </h3>
                <p>万 Stars · {SNAPSHOT_DATE} 固定快照</p>
              </div>
              <LiveChart
                input={{
                  type: 'column',
                  label: false,
                  data: [...engineProfiles]
                    .sort((a, b) => b.stars - a.stars)
                    .map((row) => ({
                      category: row.name,
                      value: toWanNumber(row.stars),
                    })),
                  annotations: highlightAnnotation,
                }}
                theme={pulseChartTheme}
                label={`四大开源推理引擎 ${SNAPSHOT_DATE} 快照 GitHub Stars 规模对比，单位万`}
                height={216}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="llm-density-compare">
              <div className={styles.chartHead}>
                <h3 id="llm-density-compare">
                  <span aria-hidden="true">04</span>每百 Star 开放 Issue 与 PR 数
                </h3>
                <p>{SNAPSHOT_DATE} 快照存量（含开放 PR）</p>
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
                label={`四大推理引擎在 ${SNAPSHOT_DATE} 快照中每百 Star 对应的开放 Issue 与 PR 数对比`}
                height={216}
                translateInput={false}
              />
            </section>
          </div>

          <aside className={styles.readingNote}>
            <strong>
              {selectedEngine === 'all'
                ? '快照存量与发版口径对照'
                : `${focusRow.name} 的发版节奏与快照存量`}
            </strong>
            <p>
              {selectedEngine === 'all'
                ? `${windowLabel} 窗口内，Ollama 发布 ${ollamaRow.releases} 条 GitHub Release（占四方 ${((ollamaRow.releases / fullWindowReleases) * 100).toFixed(1)}%，含 ${ollamaRow.prereleases} 条预发布），在 ${SNAPSHOT_DATE} 快照中以 ${fmtWan(ollamaRow.stars)} 万 Stars 居首，对应每百 Star ${ollamaRow.openPer100Stars.toFixed(2)} 条开放 Issue 与 PR；同快照中 SGLang（${sglangRow.openPer100Stars.toFixed(2)} 条/百 Star，Fork/Star 比 ${sglangRow.forkPct.toFixed(1)}%）与 vLLM（${vllmRow.openPer100Stars.toFixed(2)} 条/百 Star，${fmtInt(vllmRow.forks)} Forks）的开放存量比例更高。此外，TensorRT-LLM 同期 ${trtRow.releases} 条 Release 中包含 ${trtRow.prereleases} 条 GitHub 预发布（正式版 ${trtRow.stableReleases} 条），发版总数不等同于正式版数量。`
                : `${focusRow.name}（${focusRow.positioning}）在 ${windowLabel} 发布 ${focusRow.releases} 条 GitHub Release（正式版 ${focusRow.stableReleases} 条、GitHub 预发布 ${focusRow.prereleases} 条，占四方 ${focusReleaseShare}%，月均 ${focusRow.avgPerMonth.toFixed(1)} 条）；${SNAPSHOT_DATE} 快照中 Fork/Star 比为 ${focusRow.forkPct.toFixed(1)}%，每百 Star 对应 ${focusRow.openPer100Stars.toFixed(2)} 条开放 Issue 与 PR。`}
            </p>
          </aside>

          <section className={styles.tableBox} aria-labelledby="llm-detail-table">
            <header className={styles.tableTitle}>
              <h3 id="llm-detail-table">推理引擎生态指标明细</h3>
              <p className={styles.muted}>
                {scopeLabel} · 发版窗口 {windowLabel}（含预发布）· Stars / Forks / 开放 Issue 与 PR
                为 {SNAPSHOT_DATE} 固定快照
              </p>
            </header>
            <div
              className={styles.tableScroll}
              role="region"
              aria-label="推理引擎生态指标明细表"
              tabIndex={0}
            >
              <table className={localStyles.detailTable} aria-labelledby="llm-detail-table">
                <thead>
                  <tr>
                    <th scope="col">引擎</th>
                    <th scope="col" className={localStyles.positioningCell}>
                      定位
                    </th>
                    <th scope="col">Stars（12-16 快照）</th>
                    <th scope="col">Forks（占比）</th>
                    <th scope="col">开放 Issue/PR</th>
                    <th scope="col">窗口发版（含预发布）</th>
                  </tr>
                </thead>
                <tbody>
                  {detailRows.map((row) => (
                    <tr key={row.name}>
                      <th scope="row">{row.name}</th>
                      <td className={localStyles.positioningCell}>{row.positioning}</td>
                      <td>{fmtInt(row.stars)}</td>
                      <td>
                        {fmtInt(row.forks)}（{row.forkPct.toFixed(1)}%）
                      </td>
                      <td>{fmtInt(row.openIssues)}</td>
                      <td>
                        {row.releases} 条
                        {row.prereleases > 0 ? `（含 ${row.prereleases} 预发布）` : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {selectedEngine === 'all' && (
                  <tfoot>
                    <tr>
                      <th scope="row">四引擎合计</th>
                      <td className={localStyles.positioningCell}>覆盖本地部署与数据中心推理</td>
                      <td>{fmtInt(totalStars)}</td>
                      <td>
                        {fmtInt(totalForks)}（{((totalForks / totalStars) * 100).toFixed(1)}%）
                      </td>
                      <td>{fmtInt(totalOpenIssues)}</td>
                      <td>
                        {fmtInt(totalReleases)} 条（含 {totalPrereleases} 预发布）
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </section>

          <details className={styles.disclosure}>
            <summary>数据来源、统计口径与逐月 Release 复算明细</summary>
            <div className={localStyles.disclosureBody}>
              <p>
                <strong>仓库与 Releases 原始入口：</strong>
              </p>
              <ul className={localStyles.sourceLinks}>
                {engineProfiles.map((profile) => (
                  <li key={profile.repo}>
                    <a href={profile.repoUrl} target="_blank" rel="noreferrer">
                      {profile.repo}
                    </a>
                    （
                    <a href={profile.releasesUrl} target="_blank" rel="noreferrer">
                      Releases
                    </a>
                    ）
                  </li>
                ))}
              </ul>
              <p>
                <strong>发版口径：</strong>采集自 GitHub REST API{' '}
                <code>GET /repos/&#123;owner&#125;/&#123;repo&#125;/releases</code> 的非草稿记录（
                <code>draft = false</code>），按 <code>{RELEASE_TIME_FIELD}</code> 字段与{' '}
                <strong>{RELEASE_TIMEZONE} 时区</strong>（<code>YYYY-MM</code>）归入 2026 年 1—11
                月（剔除未结束的 12 月）。计数<strong>包含</strong> GitHub 标记为{' '}
                <code>prerelease = true</code> 的预发布及带 <code>rc</code> 后缀的候选版——例如
                TensorRT-LLM 1—11 月共 47 条中含 44 条预发布、仅 3 条正式版（11 月 3 条含 2 条预发布{' '}
                <code>v1.4.0rc3</code>、<code>v1.4.0rc4</code> 与 1 条正式版 <code>v1.3.0</code>
                ）；Ollama 含 4 条预发布及若干 <code>-rc</code> 标签；vLLM 11 月含{' '}
                <code>v0.33.0rc3</code>；SGLang 3 月含 <code>v0.5.10rc0</code>。
              </p>
              <p>
                <strong>存量口径：</strong>Stars、Forks 与开放 Issue/PR（GitHub REST API{' '}
                <code>open_issues_count</code>，该字段同时包含开放 Issue 与开放 PR）均为{' '}
                <strong>{SNAPSHOT_DATE} 固定快照</strong>
                ，不受「发版统计窗口」筛选影响；该存量仅反映快照时点未关闭条目与 Stars
                的比值，不用于推断生产环境占比、协作深度或处理效率。
              </p>
              <div className={styles.tableBox}>
                <div
                  className={styles.tableScroll}
                  role="region"
                  aria-label="当前窗口月度 Release 复算明细表"
                  tabIndex={0}
                >
                  <table className={localStyles.auditTable}>
                    <thead>
                      <tr>
                        <th scope="col">月份（UTC）</th>
                        <th scope="col">引擎</th>
                        <th scope="col">总计</th>
                        <th scope="col">正式 / 预发布</th>
                        <th scope="col" className={localStyles.positioningCell}>
                          发布 Tag 明细（按 published_at 排序）
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {scopedReleases.map((row) => (
                        <tr key={`${row.month}-${row.engine}`}>
                          <th scope="row">{row.month}</th>
                          <td className={localStyles.auditCountCell}>{row.engine}</td>
                          <td className={localStyles.auditCountCell}>{row.releases}</td>
                          <td className={localStyles.auditCountCell}>
                            {row.stableReleases} / {row.prereleases}
                          </td>
                          <td className={localStyles.auditTagsCell}>{row.tags.join(', ')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </details>

          <footer className={styles.footer}>
            <span>GPT-Vis Gallery · 开源大模型推理引擎监测</span>
            <span>
              发版口径：{RELEASE_TIME_FIELD}（{RELEASE_TIMEZONE}，含预发布）· 存量快照：
              {SNAPSHOT_DATE}
            </span>
          </footer>
        </div>
      </div>
    </article>
  );
}
