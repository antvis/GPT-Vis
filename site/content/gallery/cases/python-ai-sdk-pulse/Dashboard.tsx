'use client';

import { useMemo, useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import { exampleChartTheme } from '../../../../app/gallery/official-example-theme';
import styles from './dashboard.module.css';
import {
  buildGrowthBars,
  buildWeeklyLineData,
  fetchedAt,
  mcpFlipDates,
  mcpFlipRows,
  packagePalette,
  period,
  summaries,
  weekdayRatioBars,
} from './data';

const lineTheme = exampleChartTheme(
  'python-ai-sdk-line',
  'Python AI SDK line',
  {
    paper: '#f7f5ef',
    surface: '#ffffff',
    ink: '#171920',
    muted: '#4b5563',
    rule: '#d5d0c4',
    accent: '#1d4ed8',
    signal: '#ffffff',
    tint: '#dbeafe',
  },
  packagePalette.slice(1),
  false,
);

const barTheme = exampleChartTheme(
  'python-ai-sdk-bar',
  'Python AI SDK bar',
  {
    paper: '#f7f5ef',
    surface: '#ffffff',
    ink: '#171920',
    muted: '#4b5563',
    rule: '#d5d0c4',
    accent: '#dc2626',
    signal: '#ffffff',
    tint: '#fee2e2',
  },
  ['#1d4ed8'],
  false,
);

const rhythmTheme = exampleChartTheme(
  'python-ai-sdk-rhythm',
  'Python AI SDK rhythm',
  {
    paper: '#f7f5ef',
    surface: '#ffffff',
    ink: '#171920',
    muted: '#4b5563',
    rule: '#d5d0c4',
    accent: '#0f766e',
    signal: '#ffffff',
    tint: '#ccfbf1',
  },
  ['#0f766e'],
  false,
);

export default function Dashboard() {
  const [mode, setMode] = useState<'steady' | 'all'>('steady');

  const weeklyData = useMemo(() => buildWeeklyLineData(mode), [mode]);
  const growthBars = useMemo(() => buildGrowthBars(mode), [mode]);

  const mcp = summaries.find((s) => s.name === 'mcp')!;
  const openai = summaries.find((s) => s.name === 'openai')!;
  const anthropic = summaries.find((s) => s.name === 'anthropic')!;
  const langgraph = summaries.find((s) => s.name === 'langgraph')!;

  return (
    <article className={styles.page}>
      <header className={styles.header}>
        <b>PYPI　/　AI SDK 下载驾驶舱</b>
        <span>
          {period.start} — {period.end}　·　{period.days} 天真实快照
        </span>
      </header>

      <section className={styles.hero}>
        <div>
          <h2>MCP 单日下载量，开始超过 OpenAI SDK 了</h2>
          <p>
            基于 PyPI 官方统计（剔除镜像），按近 30 天累计口径 <strong>mcp</strong>（{mcp.last30M}
            M）仍略低于 <strong>openai</strong>（{openai.last30M}M，差{' '}
            {(openai.last30M - mcp.last30M).toFixed(1)}M），7 日周均桶也尚未交叉；但按单日口径，自{' '}
            {mcpFlipDates[0]} 起已有 {mcpFlipDates.length} 天反超 openai（详见下方明细表）。同期{' '}
            <strong>litellm</strong> 在 7–8 月出现异常高峰后回落，提示不能只看总量下结论。
          </p>
        </div>
        <aside className={styles.callout}>
          <span>Crossover Days (Daily)</span>
          <strong>{mcpFlipDates.length} 天</strong>
          <small>
            单日反超最近一次：{mcpFlipDates.at(-1)}；近 30 天累计仍为 {mcp.last30M}M 对{' '}
            {openai.last30M}M
          </small>
        </aside>
      </section>

      <div className={styles.controls}>
        <span className={styles.controlsLabel}>观察窗口</span>
        <div role="group" aria-label="观察窗口" className={styles.toggleGroup}>
          <button type="button" aria-pressed={mode === 'steady'} onClick={() => setMode('steady')}>
            9–12 月平稳期（剔除夏季异常峰）
          </button>
          <button type="button" aria-pressed={mode === 'all'} onClick={() => setMode('all')}>
            全 181 天（含 7–8 月 litellm 峰值）
          </button>
        </div>
      </div>

      <section className={styles.kpiGrid} aria-label="核心指标">
        <div className={`${styles.kpi} ${styles.kpiBlue}`}>
          <span>openai 近 30 天</span>
          <strong>{openai.last30M}M</strong>
          <small>半年增速 +{openai.growthPct}%</small>
        </div>
        <div className={`${styles.kpi} ${styles.kpiRed}`}>
          <span>mcp 近 30 天</span>
          <strong>{mcp.last30M}M</strong>
          <small>半年增速 +{mcp.growthPct}%（最接近反超）</small>
        </div>
        <div className={`${styles.kpi} ${styles.kpiTeal}`}>
          <span>anthropic 近 30 天</span>
          <strong>{anthropic.last30M}M</strong>
          <small>半年增速 +{anthropic.growthPct}%</small>
        </div>
        <div className={`${styles.kpi} ${styles.kpiYellow}`}>
          <span>最明显的“打工人框架”</span>
          <strong>{langgraph.weekdayRatio}×</strong>
          <small>langgraph 工作日 / 周末日均比</small>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <h3>
            {mode === 'steady'
              ? '平稳期周均日下载趋势（2026-09 — 12）'
              : '全周期周均日下载趋势（2026-06 — 12）'}
          </h3>
          <span>单位：百万次 / 日（7 日桶均值）</span>
        </div>
        <LiveChart
          key={`line-${mode}`}
          input={{
            type: 'line',
            data: weeklyData,
            axisXTitle: '周起始日期 (MM-DD)',
            axisYTitle: '日均下载量 (M)',
          }}
          height={300}
          label={`六个 Python AI SDK 的周均日下载趋势，当前视图为${mode === 'steady' ? '9至12月平稳期' : '全181天含异常峰'}`}
          theme={lineTheme}
          translateInput={false}
        />
        <p className={styles.cardNote}>
          {mode === 'steady'
            ? '切换至平稳期后，mcp 的 7 日周均线持续逼近 openai（12 月中旬几乎贴合但周均桶尚未交叉），5 次单日反超见下表；litellm 回到 3–4M/日区间并缓慢回升。'
            : '7–8 月 litellm 单日峰值高达 34.7M（2026-08-10），远高于其余包；点击上方“平稳期”可排除异常峰观察常态竞争。周均桶同样未交叉，5 次单日反超见下表。'}
        </p>
      </section>

      <section className={styles.tableWrap} aria-label="mcp 单日下载量超过 openai 的 5 天明细">
        <div className={styles.tableBanner}>
          <h3>5 次单日反超明细（单日原始快照）</h3>
          <span>
            近 30 天累计：mcp {mcp.last30M}M vs openai {openai.last30M}M（差{' '}
            {(openai.last30M - mcp.last30M).toFixed(1)}M）
          </span>
        </div>
        <table>
          <thead>
            <tr>
              <th>日期</th>
              <th>口径说明</th>
              <th>mcp (M)</th>
              <th>openai (M)</th>
              <th>单日差额 (M)</th>
            </tr>
          </thead>
          <tbody>
            {mcpFlipRows.map((r) => (
              <tr key={r.date}>
                <td>
                  <strong>{r.date}</strong>
                </td>
                <td>without_mirrors 单日</td>
                <td>{r.mcpM.toFixed(2)}</td>
                <td>{r.openaiM.toFixed(2)}</td>
                <td className={styles.pos}>+{r.diffM.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className={styles.splitGrid}>
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h3>{mode === 'steady' ? '9 月 vs 近 30 天增速' : '首 30 天 vs 近 30 天增速'}</h3>
            <span>单位：%</span>
          </div>
          <LiveChart
            key={`growth-${mode}`}
            input={{
              type: 'bar',
              data: growthBars,
              axisYTitle: '变化率 (%)',
            }}
            height={240}
            label={growthBars.map((b) => `${b.category} ${b.value}%`).join('，')}
            theme={barTheme}
            translateInput={false}
          />
          <p className={styles.cardNote}>
            {mode === 'steady'
              ? '9 月之后全员回升，增速依次为 mcp（+69.2%）、anthropic（+49.8%）、openai（+39.9%）、litellm（+39.5%）、langgraph（+38.8%）、langchain-core（+9.0%）。'
              : '若按首尾 30 天直接比较，litellm 因夏季异常峰值退潮呈现 -80.8%，容易被误判为“生态衰退”。'}
          </p>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h3>工作日 vs 周末下载倍率</h3>
            <span>工作日日均 ÷ 周末日均</span>
          </div>
          <LiveChart
            input={{
              type: 'bar',
              data: weekdayRatioBars,
              label: true,
              axisYTitle: '倍率 (×)',
            }}
            height={240}
            label={weekdayRatioBars.map((b) => `${b.category} ${b.value} 倍`).join('，')}
            theme={rhythmTheme}
            translateInput={false}
          />
          <p className={styles.cardNote}>
            langgraph（1.88×）工作时间特征最明显；litellm（1.28×）周末同样活跃，更贴近全天候代理/CI
            流量。
          </p>
        </section>
      </div>

      <section className={styles.tableWrap} aria-label="六个包的汇总对比表">
        <table>
          <thead>
            <tr>
              <th>包名</th>
              <th>定位</th>
              <th>首 30 天 (M)</th>
              <th>近 30 天 (M)</th>
              <th>半年变化</th>
              <th>9–12 月变化</th>
              <th>工作日/周末</th>
              <th>单日峰值 (M)</th>
            </tr>
          </thead>
          <tbody>
            {summaries.map((s) => (
              <tr key={s.name}>
                <td>
                  <span className={styles.swatch} style={{ background: s.color }} />
                  <strong>{s.label}</strong>
                </td>
                <td>{s.role}</td>
                <td>{s.first30M.toFixed(1)}</td>
                <td>{s.last30M.toFixed(1)}</td>
                <td className={s.growthPct >= 0 ? styles.pos : styles.neg}>
                  {s.growthPct >= 0 ? '+' : ''}
                  {s.growthPct.toFixed(1)}%
                </td>
                <td className={s.sepToDecGrowthPct >= 0 ? styles.pos : styles.neg}>
                  {s.sepToDecGrowthPct >= 0 ? '+' : ''}
                  {s.sepToDecGrowthPct.toFixed(1)}%
                </td>
                <td>{s.weekdayRatio.toFixed(2)}×</td>
                <td>
                  {s.peakM.toFixed(1)} <small>({s.peakDate.slice(5)})</small>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <footer className={styles.footer}>
        <b>如何读这组数</b>
        <p>
          数据来自 PyPI Stats 公开接口（<code>without_mirrors</code>，已剔除镜像），快照抓取于{' '}
          {fetchedAt}，覆盖 {period.start} 至 {period.end} 共 {period.days} 天。目录内附{' '}
          <code>snapshot.mjs</code> 可重新抓取核对。
        </p>
        <p>
          注意：PyPI 下载量不等价于真实开发者人数，CI 流水线、Docker
          构建与依赖传递（如其他框架默认安装 <code>openai</code> 或 <code>mcp</code>
          ）都会显著放大数字。7–8 月 <code>litellm</code> 的异常高值 （峰值
          34.7M/日）正是保留“平稳期切换”的原因。
        </p>
      </footer>
    </article>
  );
}
