'use client';

import { useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import styles from '../../../../app/gallery/official-example.module.css';
import { cn } from '../../../../app/lib/cn';
import localStyles from './Dashboard.module.css';
import {
  buildGenerationTrend,
  buildGrowthSources,
  buildShareTrend,
  buildStructure,
} from './chartData';
import {
  countries,
  countryRecords,
  getRecord,
  records,
  signed,
  twh,
  years,
  type Country,
} from './data';
import { energyChartTheme, energyColors } from './theme';

const startOptions = years.filter((year) => year <= 2020 && year % 5 === 0);
const endOptions = years.filter((year) => year >= 2005 && year % 5 === 0);
const renewableSources = [
  ['wind', '风电'],
  ['solar', '太阳能'],
  ['hydro', '水电'],
  ['otherRenewable', '其他可再生能源'],
] as const;
const growthText = (value: number) =>
  `较起点${value >= 0 ? '增长' : '下降'} ${Math.abs(value).toFixed(1)}%`;

export default function EnergyDashboard() {
  const [country, setCountry] = useState<Country>('中国');
  const [startYear, setStartYear] = useState(2000);
  const [endYear, setEndYear] = useState(2025);
  const [scale, setScale] = useState<'absolute' | 'index'>('absolute');

  const start = getRecord(country, startYear);
  const end = getRecord(country, endYear);
  const selectedRows = countryRecords(country, startYear, endYear);
  const periodRecords = records.filter((row) => row.year >= startYear && row.year <= endYear);
  const comparison = countries.map((name) => ({
    country: name,
    start: getRecord(name, startYear),
    end: getRecord(name, endYear),
  }));

  const totalChange = (end.total / start.total - 1) * 100;
  const renewableChange = end.renewable - start.renewable;
  const renewableGrowth = (end.renewable / start.renewable - 1) * 100;
  const renewableShareChange = end.renewableShare - start.renewableShare;
  const fossilChange = end.fossil - start.fossil;
  const fossilGrowth = (end.fossil / start.fossil - 1) * 100;
  const windSolarChange = end.wind + end.solar - start.wind - start.solar;

  const generationTrend = buildGenerationTrend(records, countries, startYear, endYear, scale);
  const shareTrend = buildShareTrend(selectedRows);
  const structure = buildStructure([start, end]);
  const growthSources = buildGrowthSources(start, end, renewableSources);

  function changeStart(value: number) {
    setStartYear(value);
    if (value >= endYear) setEndYear(value + 5);
  }

  function changeEnd(value: number) {
    setEndYear(value);
    if (value <= startYear) setStartYear(value - 5);
  }

  return (
    <article
      className={cn(styles.frame, styles.dashboard)}
      style={energyColors}
      data-energy-dashboard
    >
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>ENERGY TRANSITION / 电力观察</span>
          <span>2000—2025 · OWID 公共数据</span>
        </div>
        <div className={styles.hero}>
          <div>
            <h2>
              电力转型
              <br />
              三条路
            </h2>
            <p>
              中国、美国、德国都在增加可再生能源，但总量扩张、结构转换与化石能源退出并不同步。选择国家和年份，看清变化发生在哪里。
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>
              {end.year} 可再生能源发电占比 · {country}
            </span>
            <strong data-energy-hero={country}>
              {end.renewableShare.toFixed(1)} <small>%</small>
            </strong>
            <span>
              较 {start.year} 年 {signed(renewableShareChange)} 个百分点
            </span>
          </div>
        </div>
      </header>

      <div className={styles.dashboardLayout}>
        <aside className={styles.controls} aria-label="驾驶舱筛选范围">
          <p className={styles.controlLabel}>观察范围</p>
          <div className={styles.filters} role="group" aria-label="能源驾驶舱筛选">
            <div className={styles.filter}>
              <label htmlFor="energy-country-filter">重点国家</label>
              <select
                id="energy-country-filter"
                value={country}
                onChange={(event) => setCountry(event.target.value as Country)}
              >
                {countries.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.filter}>
              <label htmlFor="energy-start-filter">开始年份</label>
              <select
                id="energy-start-filter"
                value={startYear}
                onChange={(event) => changeStart(Number(event.target.value))}
              >
                {startOptions.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.filter}>
              <label htmlFor="energy-end-filter">结束年份</label>
              <select
                id="energy-end-filter"
                value={endYear}
                onChange={(event) => changeEnd(Number(event.target.value))}
              >
                {endOptions.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.controlSummary}>
            <p className={styles.muted} role="status">
              {country} · {startYear}—{endYear} · 三国共 {periodRecords.length} 条年度记录
            </p>
            <button
              type="button"
              className={styles.reset}
              disabled={
                country === '中国' && startYear === 2000 && endYear === 2025 && scale === 'absolute'
              }
              onClick={() => {
                setCountry('中国');
                setStartYear(2000);
                setEndYear(2025);
                setScale('absolute');
              }}
            >
              重置筛选
            </button>
          </div>
          <div className={localStyles.controlNote}>
            <strong>读图提示</strong>
            <p>“占比变化”用百分点；核电单列，不计入可再生能源。</p>
          </div>
        </aside>

        <div className={styles.body}>
          <dl className={cn(styles.metrics, styles.dashboardMetrics)}>
            <div>
              <dt>{end.year} 总发电量</dt>
              <dd>
                {twh(end.total)} <small>TWh</small>
              </dd>
              <span className={localStyles.metricDetail}>{growthText(totalChange)}</span>
            </div>
            <div>
              <dt>可再生能源发电量</dt>
              <dd data-energy-metric="renewable">
                {twh(end.renewable)} <small>TWh</small>
              </dd>
              <span className={localStyles.metricDetail}>{growthText(renewableGrowth)}</span>
            </div>
            <div>
              <dt>风光发电增量</dt>
              <dd>
                {signed(windSolarChange, 0)} <small>TWh</small>
              </dd>
              <span className={localStyles.metricDetail}>风电 + 太阳能</span>
            </div>
            <div>
              <dt>化石能源变化</dt>
              <dd data-energy-metric="fossil">
                {signed(fossilChange, 0)} <small>TWh</small>
              </dd>
              <span className={localStyles.metricDetail}>{growthText(fossilGrowth)}</span>
            </div>
          </dl>

          <div className={styles.chartRow}>
            <section className={styles.chartBox} aria-labelledby="energy-generation">
              <div className={styles.chartHead}>
                <div>
                  <h3 id="energy-generation">
                    <span aria-hidden="true">01</span>三国发电规模
                  </h3>
                  <p>{scale === 'absolute' ? 'TWh / 年' : `指数：${startYear} = 100`}</p>
                </div>
                <div className={localStyles.segmented} role="group" aria-label="发电趋势单位">
                  <button
                    type="button"
                    aria-pressed={scale === 'absolute'}
                    onClick={() => setScale('absolute')}
                  >
                    TWh
                  </button>
                  <button
                    type="button"
                    aria-pressed={scale === 'index'}
                    onClick={() => setScale('index')}
                  >
                    指数
                  </button>
                </div>
              </div>
              <LiveChart
                input={{
                  type: 'line',
                  data: generationTrend,
                  axisYTitle: scale === 'absolute' ? '发电量（TWh）' : `指数（${startYear}=100）`,
                }}
                theme={energyChartTheme}
                label={`${startYear}至${endYear}年中美德总发电量趋势，${scale === 'absolute' ? '单位TWh' : '以起点为100的指数'}`}
                height={252}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="energy-share">
              <div className={styles.chartHead}>
                <h3 id="energy-share">
                  <span aria-hidden="true">02</span>电力结构如何变化
                </h3>
                <p>{country} · 占总发电量 %</p>
              </div>
              <LiveChart
                input={{
                  type: 'line',
                  data: shareTrend,
                  axisYTitle: '发电占比（%）',
                }}
                theme={energyChartTheme}
                label={`${country}${startYear}至${endYear}年可再生与化石能源发电占比`}
                height={252}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="energy-structure">
              <div className={styles.chartHead}>
                <h3 id="energy-structure">
                  <span aria-hidden="true">03</span>起点与终点结构
                </h3>
                <p>{country} · TWh</p>
              </div>
              <LiveChart
                input={{
                  type: 'column',
                  stack: true,
                  label: false,
                  data: structure,
                  axisYTitle: '发电量（TWh）',
                }}
                theme={energyChartTheme}
                label={`${country}${startYear}和${endYear}年可再生、化石与核能发电量堆叠比较`}
                height={238}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="energy-growth">
              <div className={styles.chartHead}>
                <h3 id="energy-growth">
                  <span aria-hidden="true">04</span>可再生增量来自哪里
                </h3>
                <p>{country} · 终点减起点 / TWh</p>
              </div>
              <LiveChart
                input={{
                  type: 'bar',
                  label: false,
                  data: growthSources,
                  axisYTitle: '发电量变化（TWh）',
                }}
                theme={energyChartTheme}
                label={`${country}${startYear}至${endYear}年风电、太阳能、水电和其他可再生能源发电增量`}
                height={238}
                translateInput={false}
              />
            </section>
          </div>

          <aside className={styles.readingNote} aria-live="polite">
            <strong>
              {country}：可再生能源增加 {twh(renewableChange)} TWh，占比{' '}
              {signed(renewableShareChange)} 个百分点
            </strong>
            <p>
              同期总发电量{totalChange >= 0 ? '增长' : '下降'} {Math.abs(totalChange).toFixed(1)}
              %，化石能源发电量{fossilChange >= 0 ? '增加' : '减少'} {twh(Math.abs(fossilChange))}{' '}
              TWh。可再生占比{renewableShareChange >= 0 ? '上升' : '下降'}，化石电量
              {fossilChange >= 0 ? '仍在增加' : '同步下降'}；两者不是同一个指标。
            </p>
          </aside>

          <div className={localStyles.takeaways} aria-label="三国同期变化摘要">
            {comparison.map(({ country: name, start: first, end: last }) => {
              const shareChange = last.renewableShare - first.renewableShare;
              const windSolar = last.wind + last.solar - first.wind - first.solar;
              return (
                <button
                  type="button"
                  key={name}
                  className={localStyles.takeaway}
                  data-energy-country={name}
                  aria-pressed={country === name}
                  onClick={() => setCountry(name)}
                >
                  <span>{name}</span>
                  <strong>{signed(shareChange)} pp</strong>
                  <small>可再生占比变化 · 风光增量 {signed(windSolar, 0)} TWh</small>
                </button>
              );
            })}
          </div>

          <section className={styles.tableBox} aria-labelledby="energy-detail">
            <header className={styles.tableTitle}>
              <h3 id="energy-detail">三国同周期对照</h3>
              <p className={styles.muted}>
                {startYear} → {endYear} · 点击上方摘要可切换重点国家
              </p>
            </header>
            <p className={localStyles.scrollHint}>左右滑动查看完整表格</p>
            <div
              className={styles.tableScroll}
              role="region"
              aria-label="三国能源指标明细表"
              tabIndex={0}
            >
              <table className={localStyles.detailTable} aria-labelledby="energy-detail">
                <thead>
                  <tr>
                    <th scope="col">国家</th>
                    <th scope="col">总发电量 / TWh</th>
                    <th scope="col">可再生占比</th>
                    <th scope="col">占比变化</th>
                    <th scope="col">化石电量变化 / TWh</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map(({ country: name, start: first, end: last }) => (
                    <tr key={name} data-energy-row={name}>
                      <th scope="row">{name}</th>
                      <td>
                        {twh(first.total)} → {twh(last.total)}
                      </td>
                      <td>
                        {first.renewableShare.toFixed(1)}% → {last.renewableShare.toFixed(1)}%
                      </td>
                      <td>{signed(last.renewableShare - first.renewableShare)} pp</td>
                      <td>{signed(last.fossil - first.fossil)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <details className={styles.disclosure}>
            <summary>数据来源与指标口径</summary>
            <p>
              数据来自 Our World in Data Energy dataset 2026-09-10 固定版本，主要原始来源包括 Energy
              Institute 与 Ember。快照仅保留三国 2000—2025 年 78 条年度记录。
              可再生能源含水电、风电、太阳能和含生物能的其他可再生能源；化石能源含煤、天然气和石油。核电单列。占比变化使用百分点，增量为结束年份减开始年份。数据描述发电量，不代表装机容量或碳排放，也不单独证明政策因果。
            </p>
          </details>

          <footer className={styles.footer}>
            <span>GPT-Vis Gallery · 电力转型观察</span>
            <span>OWID 2026-09-10 快照 · 78 条记录 · 本地数据渲染</span>
          </footer>
        </div>
      </div>
    </article>
  );
}
