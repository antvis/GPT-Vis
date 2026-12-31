'use client';

import { useState, type CSSProperties } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import metrics from './data/metrics.json';
import { cityColors, climateChartTheme, climateColors } from './theme';
import styles from './work.module.css';

type CityName = keyof typeof cityColors;
type CityMetric = (typeof metrics.cities)[number];

const cities = metrics.cities as CityMetric[];
const cityNames = Object.keys(cityColors) as CityName[];
const cityByName = Object.fromEntries(cities.map((city) => [city.name, city])) as Record<
  CityName,
  CityMetric
>;
const shortDate = (date: string) => `${Number(date.slice(5, 7))}.${Number(date.slice(8, 10))}`;
const fullDate = (date: string) => `${Number(date.slice(5, 7))} 月 ${Number(date.slice(8, 10))} 日`;
const fixed = (value: number) => value.toFixed(1);

export default function AutumnCityClimate() {
  const [activeCity, setActiveCity] = useState<CityName>('北京');
  const active = cityByName[activeCity];
  const beijing = cityByName['北京'];
  const shanghai = cityByName['上海'];
  const guangzhou = cityByName['广州'];

  const temperatureData = metrics.rollingTemperature.flatMap((row) =>
    cityNames.map((city) => ({
      time: shortDate(row.date),
      value: row[city],
      group: city,
    })),
  );
  const monthlyRainData = cities.flatMap((city) =>
    city.months.map((month) => ({
      category: month.label,
      group: city.name,
      value: month.precipitation,
    })),
  );
  const monthlyComfortData = cities.flatMap((city) =>
    city.months.map((month) => ({
      category: month.label,
      group: city.name,
      value: month.comfortDays,
    })),
  );
  const rainConcentrationData = cities.map((city) => ({
    category: city.name,
    value: city.top3PrecipitationShare,
  }));

  return (
    <article className={styles.frame} style={climateColors} data-autumn-climate-report>
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>城市气候观察 · 2026 秋季</span>
          <span>09.01—11.30 · Open-Meteo 历史天气数据</span>
        </div>
        <div className={styles.hero}>
          <div>
            <p className={styles.kicker}>北京 / 上海 / 广州 · {beijing.days} 天</p>
            <h2>
              同一个秋天，
              <br />
              三种<span>温度与雨的节奏</span>
            </h2>
            <p className={styles.lead}>
              从夏季余温到 11 月降温转冷，三座城市怎样降温？雨水是均匀落下，还是集中在少数日子？这里用逐日网格再分析数据和统一的「干爽温和日」口径，阅读秋季舒适感的迁移。
            </p>
          </div>
          <aside className={styles.heroNote} aria-label="报告核心发现">
            <span className={styles.noteLabel}>一句话结论</span>
            <strong>
              北京先转冷，上海总降水最多，
              <br />
              广州的舒适秋天来得最晚。
            </strong>
            <p>
              均温从北京 {fixed(beijing.meanTemp)}°C 到广州 {fixed(guangzhou.meanTemp)}
              °C；上海累计降水 {fixed(shanghai.totalPrecipitation)} mm，为三城最高。
            </p>
          </aside>
        </div>
      </header>

      <div className={styles.body}>
        <section className={styles.kpiGrid} aria-label="三城秋季关键指标">
          {cities.map((city) => (
            <article
              className={styles.kpiCard}
              key={city.name}
              style={{ '--city-color': cityColors[city.name as CityName] } as CSSProperties}
            >
              <div className={styles.kpiCity}>
                <h3>{city.name}</h3>
                <span>
                  {city.months[0].label}—{city.months[2].label}
                </span>
              </div>
              <dl>
                <div>
                  <dt>秋季均温</dt>
                  <dd>
                    {fixed(city.meanTemp)}
                    <small>°C</small>
                  </dd>
                </div>
                <div>
                  <dt>累计降水</dt>
                  <dd>
                    {fixed(city.totalPrecipitation)}
                    <small>mm</small>
                  </dd>
                </div>
                <div>
                  <dt>干爽温和日</dt>
                  <dd>
                    {city.comfortDays}
                    <small>天</small>
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </section>

        <nav className={styles.chapterNav} aria-label="报告章节">
          <a href="#autumn-temperature">
            <span>01</span>温度轨迹
          </a>
          <a href="#autumn-rain">
            <span>02</span>降雨集中
          </a>
          <a href="#autumn-comfort">
            <span>03</span>舒适迁移
          </a>
          <a href="#autumn-data">
            <span>04</span>数据口径
          </a>
        </nav>

        <section
          className={styles.chapter}
          id="autumn-temperature"
          aria-labelledby="temperature-title"
        >
          <div className={styles.chapterHeading}>
            <p className={styles.eyebrow}>01 / 温度轨迹</p>
            <div>
              <h3 id="temperature-title">北京降温最早，广州直到 11 月才明显转凉</h3>
              <p>
                折线使用逐日平均气温的 7 天滑动平均，消去单日抖动。阴影是 18—26°C
                的温和区间；它只是本报告的统计阈值，不是气象意义上的入秋标准。
              </p>
            </div>
          </div>
          <figure className={styles.chartPanel}>
            <figcaption className={styles.chartHead}>
              <span>7 天平均气温 · 三城对照</span>
              <span>单位：°C · 9 月 7 日起</span>
            </figcaption>
            <LiveChart
              input={{
                type: 'line',
                data: temperatureData,
                annotations: [
                  {
                    type: 'rangeY',
                    range: [18, 26],
                    label: '18—26°C 温和区间',
                    style: { fill: '#dceee8', fillOpacity: 0.58, labelFill: '#527568' },
                  },
                  {
                    type: 'thresholdY',
                    threshold: 0,
                    label: '0°C',
                    style: { stroke: '#9aa9a2', labelFill: '#68756f', lineDash: [3, 5] },
                  },
                ],
              }}
              theme={climateChartTheme}
              label="北京、上海、广州 2026 年秋季逐日平均气温的七天滑动平均，单位摄氏度"
              height={330}
              translateInput={false}
            />
          </figure>
          <div className={styles.insightGrid}>
            <aside className={styles.sideNote}>
              <span>北京 · 11 月</span>
              <strong>月均 {fixed(beijing.months[2].meanTemp)}°C</strong>
              <p>
                11 月有 {beijing.novemberFreezingNights} 天最低气温降至 0°C 或以下；秋季最低为{' '}
                {shortDate(beijing.coldestNight.date)} 的 {fixed(beijing.coldestNight.value)}°C。
              </p>
            </aside>
            <aside className={styles.sideNote}>
              <span>上海 · 从热到凉</span>
              <strong>
                {fixed(shanghai.months[0].meanTemp)}°C → {fixed(shanghai.months[2].meanTemp)}°C
              </strong>
              <p>
                9 月与 11 月的月均温相差{' '}
                {fixed(shanghai.months[0].meanTemp - shanghai.months[2].meanTemp)}°C，11 月有{' '}
                {shanghai.months[2].mildDays} 天日均温处于本报告的温和区间，但均未同时满足少雨条件。
              </p>
            </aside>
            <aside className={styles.sideNote}>
              <span>广州 · 夏季余温</span>
              <strong>9 月均温 {fixed(guangzhou.months[0].meanTemp)}°C</strong>
              <p>
                {fullDate(guangzhou.warmestDay.date)}最高气温达 {fixed(guangzhou.warmestDay.value)}
                °C；11 月均温仍有 {fixed(guangzhou.months[2].meanTemp)}°C，全季最低夜温则出现在{' '}
                {shortDate(guangzhou.coldestNight.date)}，为 {fixed(guangzhou.coldestNight.value)}
                °C。
              </p>
            </aside>
          </div>
        </section>

        <section className={styles.chapter} id="autumn-rain" aria-labelledby="rain-title">
          <div className={styles.chapterHeading}>
            <p className={styles.eyebrow}>02 / 降雨集中</p>
            <div>
              <h3 id="rain-title">上海雨日达 {shanghai.rainDays} 天，北京的一场雨拉高了全季总量</h3>
              <p>
                月降水量回答「雨落在哪个月」，最大三日占比则回答「全季雨水是否被少数事件主导」。两者要一起看，不能只凭总降水量判断降雨均匀度。
              </p>
            </div>
          </div>
          <div className={styles.twoCharts}>
            <figure className={styles.chartPanel}>
              <figcaption className={styles.chartHead}>
                <span>逐月降水量</span>
                <span>单位：mm · 分组柱状</span>
              </figcaption>
              <LiveChart
                input={{
                  type: 'column',
                  group: true,
                  label: false,
                  data: monthlyRainData,
                }}
                theme={climateChartTheme}
                label="北京、上海、广州 2026 年 9 月、10 月、11 月降水量，单位毫米"
                height={280}
                translateInput={false}
              />
            </figure>
            <figure className={styles.chartPanel}>
              <figcaption className={styles.chartHead}>
                <span>最大三日降水量占全季比例</span>
                <span>单位：% · 取各自降水量前三日</span>
              </figcaption>
              <LiveChart
                input={{
                  type: 'bar',
                  label: true,
                  data: rainConcentrationData,
                }}
                theme={climateChartTheme}
                label="北京、上海、广州秋季降水量最大的三天合计占全季降水量的百分比"
                height={280}
                translateInput={false}
       ranslateInput={false}
              />
            </figure>
          </div>
          <aside className={styles.rainCallout}>
            <span className={styles.calloutNumber}>{fixed(beijing.top3PrecipitationShare)}%</span>
            <div>
              <strong>北京前三场降雨贡献了近三分之二的秋季降水</strong>
              <p>
                {fullDate(beijing.maxDailyPrecipitationDate)}单日降水{' '}
                {fixed(beijing.maxDailyPrecipitation)} mm，为三城最大单日雨量；北京全季{' '}
                {beijing.rainDays} 个雨日中，只有 {beijing.heavyRainDays} 天达到 10 mm
                及以上。上海则有 {shanghai.rainDays} 个雨日，累计{' '}
                {fixed(shanghai.totalPrecipitation)} mm。
              </p>
            </div>
          </aside>
        </section>

        <section className={styles.chapter} id="autumn-comfort" aria-labelledby="comfort-title">
          <div className={styles.chapterHeading}>
            <p className={styles.eyebrow}>03 / 舒适迁移</p>
            <div>
              <h3 id="comfort-title">北京的舒适日停在 9—10 月，广州在 11 月迎来最多</h3>
              <p>
                干爽温和日 = 日均温 18—26°C（含边界）且日降水不足 1
                mm。它同时避开寒冷、闷热和明显降雨，但不包含湿度、风速、日照，不能替代完整的人体舒适度评价。
              </p>
            </div>
          </div>
          <div className={styles.comfortLayout}>
            <figure className={styles.chartPanel}>
              <figcaption className={styles.chartHead}>
                <span>各月干爽温和日</span>
                <span>单位：天 · 每月最多 30 / 31 天</span>
              </figcaption>
              <LiveChart
                input={{
                  type: 'column',
                  group: true,
                  label: false,
                  data: monthlyComfortData,
                }}
                theme={climateChartTheme}
                label="北京、上海、广州各月满足日均温 18 至 26 摄氏度且降水不足 1 毫米的天数"
                height={275}
                translateInput={false}
              />
            </figure>
            <aside className={styles.citySwitcher} aria-label="城市舒适日明细">
              <p className={styles.controlLabel}>选择城市，查看秋季概况</p>
              <div className={styles.cityButtons} role="group" aria-label="切换城市">
                {cityNames.map((city) => (
                  <button
                    type="button"
                    key={city}
                    aria-pressed={activeCity === city}
                    className={activeCity === city ? styles.activeCity : undefined}
                    onClick={() => setActiveCity(city)}
                  >
                    <span aria-hidden="true" />
                    {city}
                  </button>
                ))}
              </div>
              <dl className={styles.activeStats} aria-live="polite">
                <div>
                  <dt>干爽温和日</dt>
                  <dd>
                    {active.comfortDays} <small>天</small>
                  </dd>
                </div>
                <div>
                  <dt>不加降水条件的温和日</dt>
                  <dd>
                    {active.mildDays} <small>天</small>
                  </dd>
                </div>
                <div>
                  <dt>雨日 / 大雨日</dt>
                  <dd>
                    {active.rainDays} / {active.heavyRainDays} <small>天</small>
                  </dd>
                </div>
              </dl>
              <p className={styles.switchNote}>
                {activeCity === '北京' &&
                  `9 月有 ${active.months[0].comfortDays} 天，10 月 ${active.months[1].comfortDays} 天；11 月为 ${active.months[2].comfortDays} 天。`}
                {activeCity === '上海' &&
                  `10 月最多，为 ${active.months[1].comfortDays} 天；9 月和 11 月分别为 ${active.months[0].comfortDays} 天和 ${active.months[2].comfortDays} 天。`}
                {activeCity === '广州' &&
                  `11 月增至 ${active.months[2].comfortDays} 天，而 9 月仅 ${active.months[0].comfortDays} 天，舒适节奏明显晚于另外两城。`}
              </p>
            </aside>
          </div>
        </section>

        <section className={styles.method} id="autumn-data" aria-labelledby="method-title">
          <p className={styles.eyebrow}>04 / 数据口径</p>
          <h3 id="method-title">{beijing.days} 天完整记录，所有数字都由同一份快照计算</h3>
          <p>
            数据于 2026-12-04 从 Open-Meteo Historical Weather API 取得，请求区间为 {metrics.start}{' '}
            至 {metrics.end}，时区 {metrics.timezone}。保存的响应包含网格坐标、{beijing.days}{' '}
            天逐日天气代码、最高/最低/平均气温、降水量和降雨量；三城均无空值。页面不请求实时接口。
          </p>
          <details className={styles.disclosure}>
            <summary>查看三城月度指标与数据文件说明</summary>
            <div
              className={styles.tableScroll}
              role="region"
              aria-label="城市月度气候指标表"
              tabIndex={0}
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">城市 / 月份</th>
                    <th scope="col">月均温 °C</th>
                    <th scope="col">降水 mm</th>
                    <th scope="col">雨日</th>
                    <th scope="col">干爽温和日</th>
                  </tr>
                </thead>
                <tbody>
                  {cities.flatMap((city) =>
                    city.months.map((month) => (
                      <tr key={`${city.name}-${month.month}`}>
                        <th scope="row">
                          {city.name} · {month.label}
                        </th>
                        <td>{fixed(month.meanTemp)}</td>
                        <td>{fixed(month.precipitation)}</td>
                        <td>{month.rainDays}</td>
                        <td>{month.comfortDays}</td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
            <p className={styles.fileNote}>
              原始响应：<code>data/open-meteo-2026-autumn.json</code>；派生指标：
              <code>data/metrics.json</code>；复算脚本：<code>data/derive_metrics.py</code>
              。网格距城市中心有一定距离，且再分析/模式数据可能随后修订；这些结果用于城市间同口径比较，不替代气象站观测或气候平均值。
            </p>
          </details>
        </section>

        <footer className={styles.footer}>
          <span>Autumn City Climate · 北京 / 上海 / 广州</span>
          <span>
            Open-Meteo · Weather data by Open-Meteo.com · CC BY 4.0 · 派生指标与图表由本作品计算
          </span>
        </footer>
      </div>
    </article>
  );
}
com · CC BY 4.0 · 派生指标与图表由本作品计算
          </span>
        </footer>
      </div>
    </article>
  );
}
