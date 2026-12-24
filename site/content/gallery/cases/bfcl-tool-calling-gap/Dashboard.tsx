'use client';

import { useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import styles from '../../../../app/gallery/official-example.module.css';
import { cn } from '../../../../app/lib/cn';
import localStyles from './Dashboard.module.css';
import {
  LEADERBOARD_URL,
  REPO_URL,
  SNAPSHOT_DATE,
  SOURCE_URL,
  bfclRecords,
  type BfclModelRecord,
} from './data';
import { bfclChartTheme, bfclColors } from './theme';

const LICENSE_OPTIONS = [
  { value: 'all', label: '全部许可（109）' },
  { value: 'proprietary', label: 'Proprietary（44）' },
  { value: 'open', label: '非 Proprietary 许可（65）' },
] as const;

const MODE_OPTIONS = [
  { value: 'all', label: '全部调用模式（109）' },
  { value: 'fc', label: '原生 Function Calling（67）' },
  { value: 'prompt', label: 'Prompt 模式（35）' },
] as const;

type LicenseFilter = (typeof LICENSE_OPTIONS)[number]['value'];
type ModeFilter = (typeof MODE_OPTIONS)[number]['value'];

function medianOf(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

function meanOf(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function fmtPct(value: number): string {
  return `${value.toFixed(2)}%`;
}

function fmtUsd(value: number): string {
  return `$${value.toFixed(2)}`;
}

function modeLabel(mode: BfclModelRecord['mode']): string {
  if (mode === 'fc') return '原生 FC';
  if (mode === 'prompt') return 'Prompt';
  return '其他';
}

function extractModeTag(model: string, mode: BfclModelRecord['mode']): string {
  if (model.includes('(FC-Thinking)')) return 'FC-T';
  if (model.includes('(Prompt-Thinking)')) return 'P-T';
  if (model.includes('(FC thinking)')) return 'FC*';
  if (mode === 'fc') return 'FC';
  if (mode === 'prompt') return 'P';
  return 'Oth';
}

function buildUniqueBarLabels(rows: BfclModelRecord[]): Map<string, string> {
  const raw = rows.map((row) => {
    const tag = extractModeTag(row.model, row.mode);
    const stem = row.model
      .replace(/-\d{8}/g, '')
      .replace(/-\d{4}-\d{2}-\d{2}/g, '')
      .replace(/-Instruct|-Preview/g, '')
      .replace(/ \((?:FC-Thinking|Prompt-Thinking|FC thinking|FC|Prompt)\)/g, '')
      .replace('Claude-Opus-', 'Opus-')
      .replace('Claude-Sonnet-', 'Sonnet-')
      .replace('Claude-Haiku-', 'Haiku-')
      .replace('Gemini-3-Pro', 'Gemini-3')
      .replace('Grok-4-1-fast-reasoning', 'Grok-4.1-fast');
    const full = `#${row.rank} ${tag} ${stem}`;
    const label = full.length > 22 ? `${full.slice(0, 21)}…` : full;
    return { model: row.model, rank: row.rank, tag, label };
  });

  const counts = new Map<string, number>();
  for (const item of raw) {
    counts.set(item.label, (counts.get(item.label) ?? 0) + 1);
  }
  const result = new Map<string, string>();
  for (const item of raw) {
    const finalLabel =
      (counts.get(item.label) ?? 0) > 1
        ? `#${item.rank} ${item.tag} ${item.model.slice(0, 12)}`
        : item.label;
    result.set(item.model, finalLabel);
  }
  return result;
}

export default function BfclToolCallingGapDashboard() {
  const [licenseFilter, setLicenseFilter] = useState<LicenseFilter>('all');
  const [modeFilter, setModeFilter] = useState<ModeFilter>('all');
  const [showAllRows, setShowAllRows] = useState(false);
  const [selectedScatterModel, setSelectedScatterModel] = useState('');

  const filtered = bfclRecords.filter(
    (row) =>
      (licenseFilter === 'all' || row.licenseGroup === licenseFilter) &&
      (modeFilter === 'all' || row.mode === modeFilter),
  );

  const scopeLicenseLabel =
    licenseFilter === 'all'
      ? '全部许可'
      : licenseFilter === 'proprietary'
        ? 'Proprietary'
        : '非 Proprietary 许可';
  const scopeModeLabel =
    modeFilter === 'all' ? '全部模式' : modeFilter === 'fc' ? '原生 FC' : 'Prompt 模式';
  const scopeLabel = `${scopeLicenseLabel} · ${scopeModeLabel}`;

  const medNonLive = medianOf(filtered.map((r) => r.nonLiveAst));
  const medLive = medianOf(filtered.map((r) => r.liveAcc));
  const medIrrelevance = medianOf(filtered.map((r) => r.irrelevance));
  const medMultiTurn = medianOf(filtered.map((r) => r.multiTurn));
  const medMemory = medianOf(filtered.map((r) => r.memory));
  const medWebSearch = medianOf(filtered.map((r) => r.webSearch));
  const gapPoints = medNonLive - medMultiTurn;

  const topModel = [...filtered].sort((a, b) => b.overall - a.overall)[0];
  const maxCostModel = [...filtered].sort((a, b) => b.cost - a.cost)[0];
  const under20 = filtered.filter((r) => r.cost <= 20);
  const valueModel = (
    under20.length > 0
      ? [...under20].sort((a, b) => b.overall - a.overall)
      : [...filtered].sort((a, b) => a.cost - b.cost)
  )[0];
  const selectedPoint =
    filtered.find((r) => r.model === selectedScatterModel) ?? valueModel ?? topModel;

  // Chart 1: 6-stage capability profile (medians in current filter)
  const stageProfileData = [
    { category: '单轮 AST', value: Number(medNonLive.toFixed(2)) },
    { category: '无关拒答', value: Number(medIrrelevance.toFixed(2)) },
    { category: '实景 Live', value: Number(medLive.toFixed(2)) },
    { category: '多轮交互', value: Number(medMultiTurn.toFixed(2)) },
    { category: '记忆', value: Number(medMemory.toFixed(2)) },
    { category: '联网搜索', value: Number(medWebSearch.toFixed(2)) },
  ];

  // Chart 2: Top 8 models in current scope - Single-turn Non-Live AST vs Multi-Turn
  const topN = [...filtered].sort((a, b) => b.overall - a.overall).slice(0, 8);
  const topBarLabels = buildUniqueBarLabels(topN);
  const topCompareData = topN.flatMap((row) => {
    const label = topBarLabels.get(row.model) ?? `${row.shortName} #${row.rank}`;
    return [
      { category: label, value: row.nonLiveAst, group: '单轮合成 AST' },
      { category: label, value: row.multiTurn, group: '多轮交互' },
    ];
  });
  const topAvgDrop = meanOf(topN.map((r) => r.nonLiveAst - r.multiTurn));

  // Chart 3: Total Benchmark Estimated Cost ($) vs Overall Acc (%) scatter
  const scatterData = filtered.map((row) => ({
    x: row.cost,
    y: row.overall,
    group: row.licenseGroup === 'proprietary' ? 'Proprietary' : '非 Proprietary 许可',
    model: row.model,
    mode: modeLabel(row.mode),
    license: row.license,
  }));
  const maxCost = Math.max(...filtered.map((r) => r.cost));

  // Chart 4: Top-k Frontier Comparison (Proprietary vs Open) within selected mode
  const modeScoped = bfclRecords.filter((r) => modeFilter === 'all' || r.mode === modeFilter);
  const propTopK = modeScoped
    .filter((r) => r.licenseGroup === 'proprietary')
    .sort((a, b) => b.overall - a.overall)
    .slice(0, 10);
  const openTopK = modeScoped
    .filter((r) => r.licenseGroup === 'open')
    .sort((a, b) => b.overall - a.overall)
    .slice(0, 10);
  const kCount = Math.min(propTopK.length, openTopK.length);
  const propSlice = propTopK.slice(0, kCount);
  const openSlice = openTopK.slice(0, kCount);

  const frontierMetrics: Array<{ label: string; pick: (r: BfclModelRecord) => number }> = [
    { label: '综合', pick: (r) => r.overall },
    { label: '单轮', pick: (r) => r.nonLiveAst },
    { label: '多轮', pick: (r) => r.multiTurn },
    { label: '搜索', pick: (r) => r.webSearch },
    { label: '记忆', pick: (r) => r.memory },
  ];

  const frontierCompareData = frontierMetrics.flatMap((m) => [
    {
      category: m.label,
      value: Number(meanOf(propSlice.map(m.pick)).toFixed(2)),
      group: `Proprietary Top ${kCount}`,
    },
    {
      category: m.label,
      value: Number(meanOf(openSlice.map(m.pick)).toFixed(2)),
      group: `非 Proprietary Top ${kCount}`,
    },
  ]);
  const propTopAvgOverall = meanOf(propSlice.map((r) => r.overall));
  const openTopAvgOverall = meanOf(openSlice.map((r) => r.overall));
  const frontierHighlight =
    licenseFilter === 'all'
      ? []
      : [
          {
            type: 'highlight' as const,
            data: {
              group:
                licenseFilter === 'proprietary'
                  ? `Proprietary Top ${kCount}`
                  : `非 Proprietary Top ${kCount}`,
            },
            style: { dimOpacity: 0.25 },
          },
        ];

  const visibleRows = showAllRows ? filtered : filtered.slice(0, 15);

  return (
    <article className={cn(styles.frame, styles.dashboard)} style={bfclColors} data-bfcl-dashboard>
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>AI Agent 评测 / 工具调用分析</span>
          <span>BFCL V4 官方快照 · {SNAPSHOT_DATE}</span>
        </div>
        <div className={styles.hero}>
          <div>
            <h2>大模型工具调用的能力断层</h2>
            <p>
              基于 UC Berkeley BFCL V4 公开榜单（109 个评测配置），观察模型从单轮合成调用进入多轮
              Agent 交互、记忆与联网搜索后的准确率落差，并对比 Proprietary 与非 Proprietary
              许可模型的基准评测估计成本前沿。
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>单轮 AST → 多轮落差 · {scopeLabel}</span>
            <strong>
              -{gapPoints.toFixed(1)} <small>pts</small>
            </strong>
            <span>
              单轮中位 {medNonLive.toFixed(1)}% → 多轮 {medMultiTurn.toFixed(1)}%
            </span>
          </div>
        </div>
      </header>

      <div className={styles.dashboardLayout}>
        <aside className={styles.controls} aria-label="筛选范围">
          <p className={styles.controlLabel}>观察维度</p>
          <div className={styles.filters} role="group" aria-label="许可与调用模式筛选">
            <div className={styles.filter}>
              <label htmlFor="bfcl-license-filter">许可类型</label>
              <select
                id="bfcl-license-filter"
                value={licenseFilter}
                onChange={(event) => {
                  setLicenseFilter(event.target.value as LicenseFilter);
                  setShowAllRows(false);
                }}
              >
                {LICENSE_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.filter}>
              <label htmlFor="bfcl-mode-filter">调用模式</label>
              <select
                id="bfcl-mode-filter"
                value={modeFilter}
                onChange={(event) => {
                  setModeFilter(event.target.value as ModeFilter);
                  setShowAllRows(false);
                }}
              >
                {MODE_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={localStyles.controlStack}>
            <p className={styles.muted} role="status">
              当前匹配 {filtered.length} / {bfclRecords.length} 个配置 · {scopeLabel}
            </p>
            <p className={localStyles.filterHint}>
              注：全榜 109 条中含 67 个原生 FC、35 个 Prompt 模式，另有 7
              个未标注模式的微调/专用模型仅计入「全部调用模式」。
            </p>
            <button
              type="button"
              className={cn(styles.reset, localStyles.resetBtn)}
              disabled={licenseFilter === 'all' && modeFilter === 'all'}
              onClick={() => {
                setLicenseFilter('all');
                setModeFilter('all');
                setShowAllRows(false);
                setSelectedScatterModel('');
              }}
            >
              重置筛选
            </button>
          </div>
        </aside>

        <div className={styles.body}>
          <dl className={cn(styles.metrics, styles.dashboardMetrics)}>
            <div>
              <dt>当前筛选最高综合分</dt>
              <dd>{fmtPct(topModel.overall)}</dd>
              <span className={localStyles.filterHint}>{topModel.shortName}</span>
            </div>
            <div>
              <dt>单轮合成 AST 中位数</dt>
              <dd>{fmtPct(medNonLive)}</dd>
              <span className={localStyles.filterHint}>实景 Live 中位 {fmtPct(medLive)}</span>
            </div>
            <div>
              <dt>多轮交互中位数</dt>
              <dd>{fmtPct(medMultiTurn)}</dd>
              <span className={localStyles.filterHint}>较单轮降 {gapPoints.toFixed(2)} pts</span>
            </div>
            <div>
              <dt>{under20.length > 0 ? '基准估计成本 ≤$20 最高分' : '当前最低基准估计成本'}</dt>
              <dd>{fmtPct(valueModel.overall)}</dd>
              <span className={localStyles.filterHint}>
                {valueModel.shortName} · 估计 {fmtUsd(valueModel.cost)}
              </span>
            </div>
          </dl>

          <div className={styles.chartRow}>
            <section className={styles.chartBox} aria-labelledby="bfcl-stage-gap">
              <div className={styles.chartHead}>
                <h3 id="bfcl-stage-gap">
                  <span aria-hidden="true">01</span>6 项核心能力中位数对照
                </h3>
                <p>准确率 % · {filtered.length} 个配置</p>
              </div>
              <LiveChart
                input={{
                  type: 'column',
                  data: stageProfileData,
                  axisYTitle: '准确率 (%)',
                  label: false,
                  annotations: [
                    {
                      type: 'highlight',
                      data: { category: '多轮交互' },
                      style: { dimOpacity: 0.45 },
                    },
                  ],
                }}
                theme={bfclChartTheme}
                label={`${scopeLabel} 下 6 项工具调用与 Agent 能力中位数准确率对比`}
                height={230}
                translateInput={false}
              />
              <p className={localStyles.chartCaption}>
                <strong>观察：</strong>单轮合成 AST（{fmtPct(medNonLive)}）与无关拒答（
                {fmtPct(medIrrelevance)}）整体较高，而多轮交互（{fmtPct(medMultiTurn)}）、Agent
                记忆（{fmtPct(medMemory)}）与联网搜索（{fmtPct(medWebSearch)}）明显下滑。
              </p>
            </section>

            <section className={styles.chartBox} aria-labelledby="bfcl-top-drop">
              <div className={styles.chartHead}>
                <h3 id="bfcl-top-drop">
                  <span aria-hidden="true">02</span>Top {topN.length} 模型单轮 vs 多轮落差
                </h3>
                <p>按综合分排序 · 准确率 %</p>
              </div>
              <LiveChart
                input={{
                  type: 'bar',
                  group: true,
                  data: topCompareData,
                  label: false,
                }}
                theme={bfclChartTheme}
                label={`${scopeLabel} 下综合分前 ${topN.length} 模型的单轮合成 AST 与多轮交互准确率对比`}
                height={230}
                translateInput={false}
              />
              <p className={localStyles.chartCaption}>
                <strong>观察：</strong>即便是当前筛选前 {topN.length} 名，单轮 AST
                到多轮交互平均仍下降 {topAvgDrop.toFixed(2)} 个百分点；第 1 名 {topModel.shortName}{' '}
                单轮 {fmtPct(topModel.nonLiveAst)}，多轮 {fmtPct(topModel.multiTurn)}。
              </p>
            </section>

            <section className={styles.chartBox} aria-labelledby="bfcl-cost-frontier">
              <div className={styles.chartHead}>
                <h3 id="bfcl-cost-frontier">
                  <span aria-hidden="true">03</span>基准评测估计成本 vs 综合准确率
                </h3>
                <p>横轴为官方基准估计成本 ($) · 纵轴综合分 (%)</p>
              </div>
              <LiveChart
                input={{
                  type: 'scatter',
                  data: scatterData,
                  axisXTitle: '基准评测估计成本 ($)',
                  axisYTitle: '综合准确率 (%)',
                  annotations: [
                    {
                      type: 'point',
                      data: {
                        x: selectedPoint.cost,
                        y: selectedPoint.overall,
                        group:
                          selectedPoint.licenseGroup === 'proprietary'
                            ? 'Proprietary'
                            : '非 Proprietary 许可',
                      },
                      pulse: false,
                    },
                  ],
                }}
                theme={bfclChartTheme}
                label={`${scopeLabel} 下基准评测估计成本与综合准确率散点分布，共 ${filtered.length} 个配置`}
                height={230}
                translateInput={false}
              />
              <div className={localStyles.scatterLookup}>
                <div className={localStyles.lookupRow}>
                  <select
                    className={localStyles.lookupSelect}
                    aria-label="散点点位查询（选择模型与模式）"
                    value={selectedPoint.model}
                    onChange={(event) => setSelectedScatterModel(event.target.value)}
                  >
                    {filtered.map((row) => (
                      <option key={row.model} value={row.model}>
                        #{row.rank} {row.model} · {fmtUsd(row.cost)} · {fmtPct(row.overall)}
                      </option>
                    ))}
                  </select>
                  <div className={localStyles.lookupChips}>
                    <button
                      type="button"
                      className={localStyles.lookupChip}
                      aria-pressed={selectedPoint.model === topModel.model}
                      onClick={() => setSelectedScatterModel(topModel.model)}
                    >
                      最高分
                    </button>
                    <button
                      type="button"
                      className={localStyles.lookupChip}
                      aria-pressed={selectedPoint.model === valueModel.model}
                      onClick={() => setSelectedScatterModel(valueModel.model)}
                    >
                      {under20.length > 0 ? '≤$20 优选' : '最低成本'}
                    </button>
                    <button
                      type="button"
                      className={localStyles.lookupChip}
                      aria-pressed={selectedPoint.model === maxCostModel.model}
                      onClick={() => setSelectedScatterModel(maxCostModel.model)}
                    >
                      最高成本
                    </button>
                  </div>
                </div>
                <p className={localStyles.lookupReadout} role="status">
                  定位点位：#{selectedPoint.rank} {selectedPoint.model} · 模式{' '}
                  {modeLabel(selectedPoint.mode)} · 许可 {selectedPoint.license} · 基准估计成本{' '}
                  {fmtUsd(selectedPoint.cost)} · 综合 {fmtPct(selectedPoint.overall)}（当前区间最高{' '}
                  {fmtUsd(maxCost)}）
                </p>
              </div>
            </section>

            <section className={styles.chartBox} aria-labelledby="bfcl-frontier-compare">
              <div className={styles.chartHead}>
                <h3 id="bfcl-frontier-compare">
                  <span aria-hidden="true">04</span>Proprietary vs 非 Proprietary Top {kCount} 均值
                </h3>
                <p>
                  {scopeModeLabel} ·{' '}
                  {licenseFilter === 'all' ? '双组并列' : `高亮 ${scopeLicenseLabel}`}
                </p>
              </div>
              <LiveChart
                input={{
                  type: 'column',
                  group: true,
                  data: frontierCompareData,
                  axisYTitle: '均值准确率 (%)',
                  label: false,
                  annotations: frontierHighlight,
                }}
                theme={bfclChartTheme}
                label={`${scopeModeLabel} 下 Proprietary 与非 Proprietary 许可各自前 ${kCount} 模型的五维均值对比`}
                height={230}
                translateInput={false}
              />
              <p className={localStyles.chartCaption}>
                <strong>观察：</strong>在 {scopeModeLabel} 中取各自前 {kCount}{' '}
                名均值（避免早期低分模型拉偏），Proprietary 综合均值 {fmtPct(propTopAvgOverall)}，非
                Proprietary 许可 {fmtPct(openTopAvgOverall)}（差{' '}
                {(propTopAvgOverall - openTopAvgOverall).toFixed(2)} pts）。
              </p>
            </section>
          </div>

          <aside className={styles.readingNote} aria-label="核心发现导读">
            <p>
              <strong>核心结论：</strong>BFCL V4 全榜 109 个配置显示，单轮函数调用（Non-Live AST
              中位数
              83.00%）已相对成熟，但多轮交互（16.50%）、记忆（15.70%）与联网搜索（10.50%）仍存在超过
              65 个百分点的中位数断层。成本方面，MIT 许可的 GLM-4.6 (FC thinking) 以 72.38% 综合分与
              68.00% 多轮分位列总榜第 4，在本次 2026-04-12 快照中，与第 1 名
              Claude-Opus-4-5-20251101 (FC)（77.47%，估计 $86.55）和第 3 名 Gemini-3-Pro-Preview
              (Prompt)（72.51%，估计
              $298.47）相比，分差较小而官方基准估计成本（$4.64）处于明显更低区间。
            </p>
          </aside>

          <section className={styles.tableBox} aria-labelledby="bfcl-detail-table">
            <div className={cn(styles.tableTitle, localStyles.tableActions)}>
              <div>
                <h3 id="bfcl-detail-table">
                  明细数据（{scopeLabel} · 共 {filtered.length} 条）
                </h3>
              </div>
              {filtered.length > 15 && (
                <button
                  type="button"
                  className={localStyles.toggleRowsBtn}
                  onClick={() => setShowAllRows((prev) => !prev)}
                >
                  {showAllRows ? `收起至前 15 条` : `展开全部 ${filtered.length} 条`}
                </button>
              )}
            </div>
            <div className={styles.tableScroll}>
              <table className={localStyles.detailTable}>
                <thead>
                  <tr>
                    <th>总榜排名</th>
                    <th>模型配置</th>
                    <th>机构</th>
                    <th>许可</th>
                    <th>模式</th>
                    <th>综合分</th>
                    <th>单轮 AST</th>
                    <th>实景 Live</th>
                    <th>多轮交互</th>
                    <th>联网搜索</th>
                    <th>Agent 记忆</th>
                    <th>无关拒答</th>
                    <th>基准估计成本</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => (
                    <tr key={`${row.rank}-${row.model}`}>
                      <td className={localStyles.textCell}>#{row.rank}</td>
                      <td className={cn(localStyles.modelCell)} title={row.model}>
                        {row.model}
                      </td>
                      <td className={localStyles.textCell}>{row.organization}</td>
                      <td className={localStyles.textCell}>{row.license}</td>
                      <td className={localStyles.textCell}>{modeLabel(row.mode)}</td>
                      <td>{fmtPct(row.overall)}</td>
                      <td>{fmtPct(row.nonLiveAst)}</td>
                      <td>{fmtPct(row.liveAcc)}</td>
                      <td>{fmtPct(row.multiTurn)}</td>
                      <td>{fmtPct(row.webSearch)}</td>
                      <td>{fmtPct(row.memory)}</td>
                      <td>{fmtPct(row.irrelevance)}</td>
                      <td>{fmtUsd(row.cost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <details className={styles.disclosure}>
            <summary>数据来源、统计口径与可复现脚本说明</summary>
            <div className={localStyles.disclosureBody}>
              <p>
                本作品全部数值来自 UC Berkeley Gorilla 团队公开发布的{' '}
                <strong>Berkeley Function Calling Leaderboard (BFCL) V4</strong> 总榜 CSV
                快照（官网标注更新日期：{SNAPSHOT_DATE}，共 109 条评测配置 × 36
                项字段，核心指标零缺失）。
              </p>
              <ul>
                <li>
                  <strong>原始快照与复算脚本：</strong>原始文件保存于作品目录{' '}
                  <code>data/bfcl_overall.csv</code>，由纯 Python 标准库脚本{' '}
                  <code>scripts/build_data.py</code> 解析生成 <code>data.ts</code>，支持{' '}
                  <code>--verify</code> 逐字段核验零误差。
                </li>
                <li>
                  <strong>统计口径边界：</strong>全量保留 109 条原始记录（含 5 个 Multi-Turn 为
                  0.00% 及 18 个 Web Search 为 0.00% 的模型配置，未人为剔除）；图 04
                  采用同调用模式下 Proprietary 与非 Proprietary 许可各自前 {kCount}{' '}
                  名均值，以观察前沿水平而不被早期低分模型拉偏。
                </li>
                <li>
                  <strong>许可与成本说明：</strong>「非 Proprietary 许可」严格按 CSV 中{' '}
                  <code>License !== &apos;Proprietary&apos;</code> 归组（既包含 MIT、Apache-2.0 等
                  OSI 开源许可，也包含 <code>CC-BY-NC-4.0</code>、
                  <code>Meta Llama 3 Community</code>、<code>gemma-terms-of-use</code>、
                  <code>falcon-llm-license</code>{' '}
                  等非商用/研究/社区许可，不将其统一简称为“开源”），明细表逐行保留原始许可名称；
                  <code>Total Cost ($)</code> 为 BFCL
                  官方基准评测集单次全量运行的估计成本，不直接等同于生产环境长期调用成本。
                </li>
              </ul>
              <ul className={localStyles.sourceLinks}>
                <li>
                  <a href={SOURCE_URL} target="_blank" rel="noreferrer">
                    BFCL V4 原始 CSV（data_overall.csv）
                  </a>
                </li>
                <li>
                  <a href={LEADERBOARD_URL} target="_blank" rel="noreferrer">
                    BFCL V4 官方榜单页面
                  </a>
                </li>
                <li>
                  <a href={REPO_URL} target="_blank" rel="noreferrer">
                    ShishirPatil/gorilla 官方仓库（Apache-2.0）
                  </a>
                </li>
              </ul>
            </div>
          </details>
        </div>
      </div>
    </article>
  );
}
