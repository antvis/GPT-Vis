'use client';

import { useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import styles from '../../../../app/gallery/official-example.module.css';
import { cn } from '../../../../app/lib/cn';
import type { CategoryGrowthRow, MonthPoint, StoreName } from './data';
import {
  categoryGrowth,
  monthlyTotals,
  storeCategoryGrowth,
  storeGrowth,
  storeMonthly,
  stores,
} from './data';
import { coffeeChartTheme, coffeeColors } from './theme';

type Scope = 'all' | StoreName;

const number = (value: number) => Math.round(value).toLocaleString('zh-CN');
const money = (value: number) => `$${number(value)}`;
const thousand = (value: number) => value / 1000;
const signedRate = new Intl.NumberFormat('zh-CN', {
  style: 'percent',
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const scopeOptions: { value: Scope; label: string }[] = [
  { value: 'all', label: '全部门店' },
  ...stores.map((name) => ({ value: name as Scope, label: name })),
];

const TOP_CATEGORIES = 5;

const average = (rows: MonthPoint[], key: 'revenue' | 'orders') =>
  rows.reduce((sum, row) => sum + row[key], 0) / rows.length;

function buildWaterfall(categories: CategoryGrowthRow[], startAvg: number) {
  const top = categories.slice(0, TOP_CATEGORIES);
  const rest = categories.slice(TOP_CATEGORIES);
  const items: { category: string; value?: number; isTotal?: boolean }[] = [
    { category: 'Q1 月均', value: thousand(startAvg) },
    ...top.map((row) => ({ category: row.name, value: thousand(row.growth) })),
  ];
  if (rest.length > 0) {
    items.push({
      category: `其他 ${rest.length} 类`,
      value: thousand(rest.reduce((sum, row) => sum + row.growth, 0)),
    });
  }
  items.push({ category: 'Q2 月均', isTotal: true });
  return items;
}

export default function CoffeeGrowthDashboard() {
  const [store, setStore] = useState<Scope>('all');

  const scopeLabel = store === 'all' ? '全部门店' : store;
  const monthly = store === 'all' ? monthlyTotals : storeMonthly[store];
  const q1Rows = monthly.slice(0, 3);
  const q2Rows = monthly.slice(3);
  const q1Avg = average(q1Rows, 'revenue');
  const q2Avg = average(q2Rows, 'revenue');
  const growth = q2Avg - q1Avg;
  const growthRate = q2Avg / q1Avg - 1;
  const q2Orders = average(q2Rows, 'orders');

  const categories = store === 'all' ? categoryGrowth : storeCategoryGrowth[store];
  const scopeGrowth = categories.reduce((sum, row) => sum + row.growth, 0);
  const topTwoGrowth = categories.slice(0, 2).reduce((sum, row) => sum + row.growth, 0);
  const topTwoShare = (topTwoGrowth / scopeGrowth) * 100;

  const latest = monthly[monthly.length - 1];
  const previous = monthly[monthly.length - 2];
  const latestGrowth = signedRate.format(latest.revenue / previous.revenue - 1);

  const trend = monthly.map((row) => ({ time: row.month, value: thousand(row.revenue) }));
  const waterfall = buildWaterfall(categories, q1Avg);

  const storeSpread =
    Math.max(...storeGrowth.map((row) => row.sharePct)) -
    Math.min(...storeGrowth.map((row) => row.sharePct));
  const storeSharesText = storeGrowth
    .map((row) => `${row.store} ${row.sharePct.toFixed(1)}%`)
    .join(' · ');
  const selectedStore = storeGrowth.find((row) => row.store === store);

  const readingStrong =
    store === 'all'
      ? '增长齐头并进，品类高度集中'
      : `${store} 增长贡献 ${(selectedStore?.sharePct ?? 0).toFixed(1)}%`;
  const readingBody =
    store === 'all'
      ? `三家门店的贡献差只有 ${storeSpread.toFixed(1)} 个百分点（${storeSharesText}），增长几乎同步；真正的增长引擎是咖啡与茶饮，两者合计贡献 ${topTwoShare.toFixed(1)}% 的增长。`
      : `Q1 月均 ${money(q1Avg)} → Q2 月均 ${money(q2Avg)}，增长 ${signedRate.format(growthRate)}；其中咖啡与茶饮合计贡献 ${topTwoShare.toFixed(1)}% 的增长。`;

  return (
    <article
      className={cn(styles.frame, styles.dashboard)}
      style={coffeeColors}
      data-coffee-dashboard
    >
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>咖啡零售 / 增长拆解</span>
          <span>2023 上半年 · 公开数据集聚合</span>
        </div>
        <div className={styles.hero}>
          <div>
            <h2>营收涨了 72%，靠什么？</h2>
            <p>
              2023 上半年，三家门店的月均营收从 $85.6k 涨到
              $147.4k。增长来自哪儿？是某家门店跑赢，还是少数品类在拉动？
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>
              {latest.month}营收 · {scopeLabel}
            </span>
            <strong>
              {(latest.revenue / 1000).toFixed(1)} <small>千美元</small>
            </strong>
            <span>
              较 {previous.month} {latestGrowth}
            </span>
          </div>
        </div>
      </header>

      <div className={styles.dashboardLayout}>
        <aside className={styles.controls} aria-label="筛选范围">
          <p className={styles.controlLabel}>筛选范围</p>
          <div className={styles.filters} role="group" aria-label="驾驶舱筛选">
            <div className={styles.filter}>
              <label htmlFor="coffee-store-filter">门店</label>
              <select
                id="coffee-store-filter"
                value={store}
                onChange={(event) => setStore(event.target.value as Scope)}
              >
                {scopeOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.controlSummary}>
            <p className={styles.muted} role="status">
              {scopeLabel} · 2023-01—2023-06 · {monthly.length} 个月
            </p>
            <button
              type="button"
              className={styles.reset}
              disabled={store === 'all'}
              onClick={() => setStore('all')}
            >
              重置筛选
            </button>
          </div>
        </aside>

        <div className={styles.body}>
          <dl className={cn(styles.metrics, styles.dashboardMetrics)}>
            <div>
              <dt>Q2 月均营收</dt>
              <dd>{money(q2Avg)}</dd>
            </div>
            <div>
              <dt>较 Q1 增长</dt>
              <dd>{signedRate.format(growthRate)}</dd>
            </div>
            <div>
              <dt>Q2 月均订单</dt>
              <dd>{number(q2Orders)}</dd>
            </div>
            <div>
              <dt>咖啡 + 茶饮贡献</dt>
              <dd>{topTwoShare.toFixed(1)}%</dd>
            </div>
          </dl>

          <div className={styles.chartRow}>
            <section className={styles.chartBox} aria-labelledby="coffee-trend">
              <div className={styles.chartHead}>
                <h3 id="coffee-trend">
                  <span aria-hidden="true">01</span>月度营收趋势
                </h3>
                <p>{scopeLabel} · 千美元</p>
              </div>
              <LiveChart
                input={{
                  type: 'line',
                  data: trend,
                  annotations: [{ type: 'point', data: trend[trend.length - 1], pulse: false }],
                }}
                theme={coffeeChartTheme}
                label={`${scopeLabel} 2023 年 1 月至 6 月的月度营收趋势，单位千美元`}
                height={224}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="coffee-stores">
              <div className={styles.chartHead}>
                <h3 id="coffee-stores">
                  <span aria-hidden="true">02</span>门店增长贡献
                </h3>
                <p>{store === 'all' ? '三家门店对照' : `高亮 ${store}`} · %</p>
              </div>
              <LiveChart
                input={{
                  type: 'bar',
                  label: false,
                  data: storeGrowth.map((row) => ({
                    category: row.store,
                    value: row.sharePct,
                  })),
                  annotations:
                    store === 'all'
                      ? []
                      : [
                          {
                            type: 'highlight',
                            data: { category: store },
                            style: { dimOpacity: 0.32 },
                          },
                        ],
                }}
                theme={coffeeChartTheme}
                label={`三家门店对总营收增长的贡献占比${store === 'all' ? '' : `，突出显示 ${store}`}`}
                height={224}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="coffee-categories">
              <div className={styles.chartHead}>
                <h3 id="coffee-categories">
                  <span aria-hidden="true">03</span>品类增长贡献拆解
                </h3>
                <p>{scopeLabel} · Q1 月均 → Q2 月均 · 千美元</p>
              </div>
              <LiveChart
                input={{ type: 'waterfall', data: waterfall }}
                theme={coffeeChartTheme}
                label={`${scopeLabel} Q1 到 Q2 月均营收按品类拆解的瀑布图，单位千美元`}
                height={260}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="coffee-orders">
              <div className={styles.chartHead}>
                <h3 id="coffee-orders">
                  <span aria-hidden="true">04</span>月度订单量
                </h3>
                <p>{scopeLabel} · 笔</p>
              </div>
              <LiveChart
                input={{
                  type: 'column',
                  label: false,
                  data: monthly.map((row) => ({ category: row.month, value: row.orders })),
                }}
                theme={coffeeChartTheme}
                label={`${scopeLabel} 2023 年 1 月至 6 月每月订单量`}
                height={260}
                translateInput={false}
              />
            </section>
          </div>

          <aside className={styles.readingNote}>
            <strong>{readingStrong}</strong>
            <p>{readingBody}</p>
          </aside>

          <section className={styles.tableBox} aria-labelledby="coffee-detail">
            <header className={styles.tableTitle}>
              <h3 id="coffee-detail">品类增长明细</h3>
              <p className={styles.muted}>{scopeLabel} · Q1 / Q2 月均 · 金额精确到美元</p>
            </header>
            <div
              className={styles.tableScroll}
              role="region"
              aria-label="品类增长明细表"
              tabIndex={0}
            >
              <table aria-labelledby="coffee-detail">
                <thead>
                  <tr>
                    <th scope="col">品类</th>
                    <th scope="col">Q1 月均</th>
                    <th scope="col">Q2 月均</th>
                    <th scope="col">增长</th>
                    <th scope="col">贡献占比</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((row) => (
                    <tr key={row.name}>
                      <th scope="row">{row.name}</th>
                      <td>{money(row.q1Avg)}</td>
                      <td>{money(row.q2Avg)}</td>
                      <td>{money(row.growth)}</td>
                      <td>{row.sharePct.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">合计</th>
                    <td>{money(q1Avg)}</td>
                    <td>{money(q2Avg)}</td>
                    <td>{money(growth)}</td>
                    <td>100%</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <details className={styles.disclosure}>
            <summary>数据与指标口径</summary>
            <p>
              14.9 万笔交易覆盖 2023-01 至 2023-06、3 家纽约门店与 9 个品类，来源为 Kaggle
              公开数据集 Maven Roasters Coffee Shop Sales（CC0）。营收 = 单价 × 数量；Q1 取 1—3
              月、Q2 取 4—6 月，均按月均值比较；贡献占比 = 该品类（门店）的增长 ÷
              总增长。品类中文名仅用于阅读，原始英文名见数据源。本作品只做描述性拆解，不做因果推断。
            </p>
          </details>

          <footer className={styles.footer}>
            <span>GPT-Vis Gallery · 咖啡零售</span>
            <span>公开数据 · CC0-1.0 · 不请求业务接口</span>
          </footer>
        </div>
      </div>
    </article>
  );
}
