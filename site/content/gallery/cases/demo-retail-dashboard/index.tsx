'use client';

import { useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import {
  dashboardChartTheme,
  dashboardColors,
} from '../../../../app/gallery/official-example-theme';
import styles from '../../../../app/gallery/official-example.module.css';
import { cn } from '../../../../app/lib/cn';
import type { GalleryMetadata } from '../../types';
import { records, regions, summarize, weeks } from './data';

export const metadata = {
  title: '零售经营驾驶舱：从总览到区域',
  description:
    '官方驾驶舱示例：切换区域和周数，联动总览、趋势和明细，同时保留同周期的区域对照。全部为模拟数据。',
  author: { name: 'GPT-Vis 官方示例', url: 'https://github.com/antvis/GPT-Vis' },
  tags: ['demo', '零售', '驾驶舱'],
  sources: [{ label: '为本示例编写的24条区域周度模拟记录', license: 'CC0-1.0' }],
} satisfies GalleryMetadata;

const number = (value: number) => value.toLocaleString('zh-CN');
const money = (value: number) => `¥${number(value)}`;
const tenThousand = (value: number) => Number((value / 10000).toFixed(2));
const signedRate = new Intl.NumberFormat('zh-CN', {
  style: 'percent',
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
  signDisplay: 'exceptZero',
});
const regionOptions = [
  { value: 'all', label: '全部区域' },
  ...regions.map((name) => ({ value: name, label: name })),
];
const periodOptions = [
  { value: '8', label: '最近 8 周' },
  { value: '4', label: '最近 4 周' },
];

export default function RetailDashboard() {
  const [region, setRegion] = useState('all');
  const [period, setPeriod] = useState('8');
  const start = weeks.length - Number(period);
  const scope = region === 'all' ? '全部区域' : region;
  const periodRecords = records.filter((row) => row.weekIndex >= start);
  const selected = periodRecords.filter((row) => region === 'all' || row.region === region);
  const totals = summarize(selected);
  const comparison = regions
    .map((name) => ({ name, ...summarize(periodRecords.filter((row) => row.region === name)) }))
    .sort((left, right) => right.revenue - left.revenue);
  const detail = comparison.filter(({ name }) => region === 'all' || name === region);
  const weekly = weeks.slice(start).map((week) => ({
    week,
    ...summarize(selected.filter((row) => row.week === week)),
  }));
  const latest = weekly[weekly.length - 1];
  const previous = weekly[weekly.length - 2];
  const latestGrowth = signedRate.format(latest.revenue / previous.revenue - 1);
  const trend = weekly.map(({ week, revenue }) => ({
    time: week,
    value: tenThousand(revenue),
  }));
  const reference = detail[0];
  const fullRevenue = comparison.reduce((sum, row) => sum + row.revenue, 0);
  const share = ((reference.revenue / fullRevenue) * 100).toFixed(1);

  return (
    <article
      className={cn(styles.frame, styles.dashboard)}
      style={dashboardColors}
      data-demo-dashboard
    >
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>零售经营 / 周度监测</span>
          <span>按周汇总 · 模拟数据</span>
        </div>
        <div className={styles.hero}>
          <div>
            <h2>经营周报</h2>
            <p>跟踪销售、订单和访问转化。切换区域时，保留同周期的销售对照。</p>
          </div>
          <div className={styles.heroStat}>
            <span>
              {latest.week} 当周销售额 · {scope}
            </span>
            <strong>
              {(latest.revenue / 10000).toFixed(2)} <small>万元</small>
            </strong>
            <span>较前一周 {latestGrowth}</span>
          </div>
        </div>
      </header>

      <div className={styles.dashboardLayout}>
        <aside className={styles.controls} aria-label="筛选范围">
          <p className={styles.controlLabel}>筛选范围</p>
          <div className={styles.filters} role="group" aria-label="驾驶舱筛选">
            <div className={styles.filter}>
              <label htmlFor="retail-region-filter">区域</label>
              <select
                id="retail-region-filter"
                value={region}
                onChange={(event) => setRegion(event.target.value)}
              >
                {regionOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.filter}>
              <label htmlFor="retail-period-filter">时间范围</label>
              <select
                id="retail-period-filter"
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
              >
                {periodOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.controlSummary}>
            <p className={styles.muted} role="status">
              {scope} · {weeks[start]}—{latest.week} · {selected.length} 条记录
            </p>
            <button
              type="button"
              className={styles.reset}
              disabled={region === 'all' && period === '8'}
              onClick={() => {
                setRegion('all');
                setPeriod('8');
              }}
            >
              重置筛选
            </button>
          </div>
        </aside>

        <div className={styles.body}>
          <dl className={cn(styles.metrics, styles.dashboardMetrics)}>
            <div>
              <dt>销售额</dt>
              <dd data-demo-metric="revenue">{money(totals.revenue)}</dd>
            </div>
            <div>
              <dt>订单数</dt>
              <dd data-demo-metric="orders">{number(totals.orders)}</dd>
            </div>
            <div>
              <dt>访问次数</dt>
              <dd>{number(totals.visits)}</dd>
            </div>
            <div>
              <dt>访问下单率</dt>
              <dd>{totals.conversion.toFixed(2)}%</dd>
            </div>
          </dl>

          <div className={styles.chartRow}>
            <section className={styles.chartBox} aria-labelledby="retail-trend">
              <div className={styles.chartHead}>
                <h3 id="retail-trend">
                  <span aria-hidden="true">01</span>每周销售额
                </h3>
                <p>{scope} · 万元 / 周</p>
              </div>
              <LiveChart
                input={{
                  type: 'line',
                  data: trend,
                  annotations: [{ type: 'point', data: trend[trend.length - 1], pulse: false }],
                }}
                theme={dashboardChartTheme}
                label={`${scope}最近 ${period} 周的销售额趋势，单位万元`}
                height={224}
                translateInput={false}
              />
            </section>
            <section className={styles.chartBox} aria-labelledby="retail-compare">
              <div className={styles.chartHead}>
                <h3 id="retail-compare">
                  <span aria-hidden="true">02</span>同期区域对照
                </h3>
                <p>{region === 'all' ? '全部区域' : `高亮${region}`} · 万元</p>
              </div>
              <LiveChart
                input={{
                  type: 'bar',
                  label: false,
                  data: comparison.map((row) => ({
                    category: row.name,
                    value: tenThousand(row.revenue),
                  })),
                  annotations:
                    region === 'all'
                      ? []
                      : [
                          {
                            type: 'highlight',
                            data: { category: region },
                            style: { dimOpacity: 0.32 },
                          },
                        ],
                }}
                theme={dashboardChartTheme}
                label={`最近 ${period} 周全部区域的销售额对比，单位万元${region === 'all' ? '' : `，突出显示${region}`}`}
                height={224}
                translateInput={false}
              />
            </section>
            <section className={styles.chartBox} aria-labelledby="retail-orders">
              <div className={styles.chartHead}>
                <h3 id="retail-orders">
                  <span aria-hidden="true">03</span>每周订单量
                </h3>
                <p>{scope} · 笔 / 周</p>
              </div>
              <LiveChart
                input={{
                  type: 'column',
                  label: false,
                  data: weekly.map(({ week, orders }) => ({ category: week, value: orders })),
                }}
                theme={dashboardChartTheme}
                label={`${scope}最近 ${period} 周的订单量`}
                height={212}
                translateInput={false}
              />
            </section>
            <section className={styles.chartBox} aria-labelledby="retail-conversion">
              <div className={styles.chartHead}>
                <h3 id="retail-conversion">
                  <span aria-hidden="true">04</span>访问下单率
                </h3>
                <p>{scope} · %</p>
              </div>
              <LiveChart
                input={{
                  type: 'line',
                  data: weekly.map(({ week, conversion }) => ({
                    time: week,
                    value: Number(conversion.toFixed(2)),
                  })),
                }}
                theme={dashboardChartTheme}
                label={`${scope}最近 ${period} 周访问下单率，订单数除以访问次数`}
                height={212}
                translateInput={false}
              />
            </section>
          </div>

          <aside className={styles.readingNote}>
            <strong>{region === 'all' ? '销售额最高的区域' : '所选区域的销售额占比'}</strong>
            <p>
              {reference.name}占同期全部区域销售额的 {share}%，共 {money(reference.revenue)}。
            </p>
          </aside>

          <section className={styles.tableBox} aria-labelledby="retail-detail">
            <header className={styles.tableTitle}>
              <h3 id="retail-detail">区域经营明细</h3>
              <p className={styles.muted}>
                {scope} · {weeks[start]}—{latest.week} · 金额精确到元
              </p>
            </header>
            <div
              className={styles.tableScroll}
              role="region"
              aria-label="区域经营明细表"
              tabIndex={0}
            >
              <table aria-labelledby="retail-detail">
                <thead>
                  <tr>
                    <th scope="col">区域</th>
                    <th scope="col">销售额</th>
                    <th scope="col">订单数</th>
                    <th scope="col">访问下单率</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.map((row) => (
                    <tr key={row.name}>
                      <th scope="row">{row.name}</th>
                      <td>{money(row.revenue)}</td>
                      <td>{number(row.orders)}</td>
                      <td>{row.conversion.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
                {region === 'all' && (
                  <tfoot>
                    <tr>
                      <th scope="row">全部区域</th>
                      <td>{money(totals.revenue)}</td>
                      <td>{number(totals.orders)}</td>
                      <td>{totals.conversion.toFixed(2)}%</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </section>

          <details className={styles.disclosure}>
            <summary>数据与指标口径</summary>
            <p>
              24 条模拟记录覆盖 3 个区域和 8
              个自然周。销售额为订单数乘以固定模拟客单价，未扣除退款；访问次数不去重。访问下单率用总订单数除以总访问次数，不取各区比率的平均。
            </p>
          </details>

          <footer className={styles.footer}>
            <span>GPT-Vis 官方示例 · 零售经营</span>
            <span>模拟数据 · CC0-1.0 · 不请求业务接口</span>
          </footer>
        </div>
      </div>
    </article>
  );
}
