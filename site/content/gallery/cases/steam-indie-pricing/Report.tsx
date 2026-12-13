'use client';

import { useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import data from './data.json';
import styles from './report.module.css';
import { chartTheme } from './theme';

const count = (value: number) => value.toLocaleString('zh-CN');
const percent = (value: number | null) => (value === null ? '无数据' : `${value.toFixed(1)}%`);
const price = (value: number | null) => (value === null ? '无数据' : `$${value.toFixed(2)}`);
const minimumOptions = [1, 20, 50, 100];
const tagNames: Record<string, string> = {
  'Rogue-like': '肉鸽',
  'Pixel Graphics': '像素画面',
  Simulation: '模拟',
  Puzzle: '解谜',
  Horror: '恐怖',
  'Story Rich': '剧情丰富',
};

const gameDescriptions: Record<number, string> = {
  105600: '挖掘、建造与探索组成的像素沙盒。',
  588650: '在不断变化的城堡中反复挑战的动作肉鸽。',
  739630: '四名玩家合作搜集线索、调查灵异现象。',
  413150: '从一片旧农场开始的田园生活。',
  1145360: '以希腊神话为背景，一次次尝试逃离冥界。',
};
const gameTitles: Record<number, string> = {
  105600: '泰拉瑞亚',
  588650: '死亡细胞',
  739630: '恐鬼症',
  413150: '星露谷物语',
  1145360: '哈迪斯',
};
type GameExample = (typeof data.views)[number]['spotlights']['price'][number];

function GameExamples({ games }: { games: GameExample[] }) {
  if (games.length === 0) return null;
  return (
    <div className={styles.gameExamples} aria-label="当前筛选中的游戏例子">
      {games.map((game) => (
        <article className={styles.gameCard} key={`${game.context}-${game.id}`}>
          <div className={styles.gameTopLine}>
            <span>{tagNames[game.context] ?? game.context}</span>
            <strong>{price(game.price)}</strong>
          </div>
          <h4>
            <a
              href={`https://store.steampowered.com/app/${game.id}/`}
              target="_blank"
              rel="noreferrer"
            >
              {gameTitles[game.id] ?? game.name} <span aria-hidden="true">↗</span>
            </a>
          </h4>
          {gameTitles[game.id] && <span className={styles.gameEnglishName}>{game.name}</span>}
          {gameDescriptions[game.id] && <p>{gameDescriptions[game.id]}</p>}
          <p className={styles.gameEvidence}>
            {count(game.reviews)} 条评测中，<strong>{percent(game.rating)}</strong> 为好评。
          </p>
        </article>
      ))}
    </div>
  );
}

export default function SteamIndieReport() {
  const [minimum, setMinimum] = useState(50);
  const [cohort, setCohort] = useState('all');
  const [priceMode, setPriceMode] = useState('price');
  const [eaMetric, setEaMetric] = useState('rating');
  const view =
    data.views.find(
      (item) => item.minimum === minimum && item.cohort === cohort && item.priceMode === priceMode,
    ) ?? data.views[0];
  const paidBands = view.bands.slice(1);
  const comparable = paidBands.filter((band) => band.count >= 30);
  const bestReputation = [...comparable].sort(
    (left, right) => (right.highShare ?? 0) - (left.highShare ?? 0),
  )[0];
  const mostReviewed = [...comparable].sort(
    (left, right) => (right.medianReviews ?? 0) - (left.medianReviews ?? 0),
  )[0];
  const lowBand = paidBands[0];
  const middleBand = paidBands[2];
  const priceRatio =
    lowBand.count >= 30 &&
    middleBand.count >= 30 &&
    lowBand.highShare &&
    middleBand.highShare !== null
      ? middleBand.highShare / lowBand.highShare
      : null;
  const priceHeadline =
    priceRatio === null
      ? '看看高口碑作品集中在哪一档'
      : priceRatio >= 1
        ? `$10–20 档的高口碑比例，是低价档的 ${priceRatio.toFixed(1)} 倍`
        : '$5 以下的高口碑比例更高';
  const eaComparisons = paidBands.filter((band) => band.ea.every((row) => row.count >= 30));
  const eaFocus = eaComparisons.find((band) => band.label === '$10–20') ?? eaComparisons[0];
  const eaGroup = eaFocus?.ea.find((row) => row.group === '带 EA 标记');
  const otherGroup = eaFocus?.ea.find((row) => row.group === '无 EA 标记');
  const ratingGap = eaFocus?.eaRatingGap ?? null;
  const eaHeadline =
    ratingGap === null
      ? '看看各价格带的 EA 表现'
      : Math.abs(ratingGap) < 0.05
        ? `${eaFocus.label} 档，两组平均好评率接近`
        : `${eaFocus.label} 档，EA 组好评率${ratingGap > 0 ? '低' : '高'} ${Math.abs(ratingGap).toFixed(1)} 个百分点`;
  const comparableTags = view.tags.filter((tag) => tag.count >= 30);
  const bestTag = [...comparableTags].sort(
    (a, b) => (b.positive90Share ?? 0) - (a.positive90Share ?? 0),
  )[0];
  const lowestTag = [...comparableTags].sort(
    (a, b) => (a.positive90Share ?? 0) - (b.positive90Share ?? 0),
  )[0];
  const priciestTag = [...comparableTags].sort(
    (a, b) => (b.medianPrice ?? 0) - (a.medianPrice ?? 0),
  )[0];
  const tagHeadline = bestTag
    ? `${tagNames[bestTag.tag]}标签，高分率达到 ${percent(bestTag.positive90Share)}`
    : '看看六类游戏的价格与口碑';
  const eaRows = paidBands.flatMap((band) => band.ea);
  const eaChart = eaRows
    .filter((row) => row.count >= 30)
    .map((row) => ({
      category: row.label,
      group: row.group,
      value: (eaMetric === 'rating' ? row.meanRating : row.hitShare) ?? 0,
    }));
  const tagPoints = view.tags.flatMap((tag) =>
    tag.count >= 30 && tag.medianPrice !== null && tag.positive90Share !== null
      ? [{ x: tag.medianPrice, y: tag.positive90Share, group: tagNames[tag.tag], size: tag.count }]
      : [],
  );
  const reset = () => {
    setMinimum(50);
    setCohort('all');
    setPriceMode('price');
    setEaMetric('rating');
  };

  return (
    <article className={styles.report} data-steam-report>
      <header className={styles.hero}>
        <div className={styles.issueLine}>
          <span>
            <i aria-hidden="true" /> INDIE / PRICE / RECEPTION
          </span>
          <span>STEAM 数据观察 · 01</span>
        </div>
        <div className={styles.heroGrid}>
          <div>
            <p className={styles.kicker}>价格越高，口碑就越好吗？</p>
            <h2>
              好口碑，
              <br />
              集中在哪个<span>价格带</span>？
            </h2>
            <p className={styles.intro}>
              从 Terraria 的像素沙盒，到 Dead Cells 的城堡挑战，价格各异的独立游戏都能赢得好评。
              把它们放回整个价格带，看看哪些价位更容易遇见好作品。
            </p>
          </div>
          <aside className={styles.heroAside}>
            <span className={styles.heroLabel}>$10–20 vs $5 以下 · 高口碑占比</span>
            <strong>
              {priceRatio === null ? percent(middleBand.highShare) : `${priceRatio.toFixed(1)}×`}
            </strong>
            <span className={styles.heroLabel}>
              {percent(middleBand.highShare)} 对 {percent(lowBand.highShare)} · 随当前筛选更新
            </span>
            <div className={styles.coverage}>
              <span>数据快照</span>
              <b>
                {data.provenance.updatedFrom.slice(0, 10)} 至<br />
                {data.provenance.updatedTo.slice(0, 10)}
              </b>
            </div>
            <p>美元售价 · 累计评测 · FronkonGames 数据集</p>
          </aside>
        </div>
        <nav className={styles.chapterNav} aria-label="报告章节">
          <a href="#steam-price">
            <span>01</span> 寻找价格带
          </a>
          <a href="#steam-ea">
            <span>02</span> 对照抢先体验
          </a>
          <a href="#steam-tags">
            <span>03</span> 下钻游戏标签
          </a>
        </nav>
      </header>

      <div className={styles.content}>
        <div className={styles.controls} role="group" aria-label="分析样本筛选">
          <div className={styles.threshold}>
            <span id="steam-minimum-label">每款游戏至少有多少条评测？</span>
            <div className={styles.segmented} role="group" aria-labelledby="steam-minimum-label">
              {minimumOptions.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={minimum === value}
                  onClick={() => setMinimum(value)}
                >
                  {value} 条
                </button>
              ))}
            </div>
          </div>
          <div className={styles.selectControl}>
            <label htmlFor="steam-cohort">发行时间</label>
            <select
              id="steam-cohort"
              value={cohort}
              onChange={(event) => setCohort(event.target.value)}
            >
              <option value="all">全部年份</option>
              <option value="recent">2020–2026 年</option>
            </select>
          </div>
          <div className={styles.selectControl}>
            <label htmlFor="steam-price-mode">价格口径</label>
            <select
              id="steam-price-mode"
              value={priceMode}
              onChange={(event) => setPriceMode(event.target.value)}
            >
              <option value="price">快照售价 · 含折扣</option>
              <option value="base">折前价格 · 仅有记录的样本</option>
            </select>
          </div>
          <button className={styles.reset} type="button" onClick={reset}>
            重置
          </button>
        </div>

        <p className={styles.scope} role="status" data-steam-scope>
          当前纳入 <strong data-steam-count>{count(view.summary.count)}款</strong> · 评测数 ≥{' '}
          {minimum} · {cohort === 'all' ? '全部发行年份' : '2020–2026 年发行'}
          {view.missingPrice > 0 ? ` · 缺价 ${count(view.missingPrice)} 款` : ''}
        </p>
        <section className={styles.takeaways} aria-label="当前样本的三个发现" data-steam-takeaways>
          <a href="#steam-price">
            <span>01 / 价格带</span>
            <h3>
              {priceRatio === null
                ? '高口碑集中在哪？'
                : priceRatio >= 1
                  ? '$10–20 的高口碑比例更高'
                  : '$5 以下的高口碑比例更高'}
            </h3>
            <p>
              $10–20 档为 <strong>{percent(middleBand.highShare)}</strong>，$5 以下为{' '}
              {percent(lowBand.highShare)}。
            </p>
          </a>
          <a href="#steam-ea">
            <span>02 / 抢先体验</span>
            <h3>
              {ratingGap === null
                ? '换个范围看看 EA'
                : `EA 组平均好评率${ratingGap > 0 ? '更低' : '更高'}`}
            </h3>
            <p>
              {ratingGap === null ? (
                '选择全部年份，查看两组的对照。'
              ) : (
                <>
                  {eaFocus.label} 档，两组相差{' '}
                  <strong>{Math.abs(ratingGap).toFixed(1)} 个百分点</strong>。
                </>
              )}
            </p>
          </a>
          <a href="#steam-tags">
            <span>03 / 游戏标签</span>
            <h3>{bestTag ? `${tagNames[bestTag.tag]}标签的高分率居首` : '看看标签间的差异'}</h3>
            <p>
              {bestTag ? (
                <>
                  每 100 款中约 <strong>{Math.round(bestTag.positive90Share ?? 0)} 款</strong>
                  的好评率达到 90%。
                </>
              ) : (
                '选择更多游戏，查看标签对照。'
              )}
            </p>
          </a>
        </section>

        <section id="steam-price" className={styles.chapter} aria-labelledby="steam-price-heading">
          <div className={styles.chapterHeading}>
            <span className={styles.chapterNumber}>01</span>
            <div>
              <p className={styles.kicker}>价格与回响</p>
              <h3 id="steam-price-heading" data-steam-price-finding>
                {priceHeadline}
              </h3>
            </div>
          </div>
          <p className={styles.sectionIntro}>
            好评率达到 95%、评测数达到 500 条，就计为一款高口碑作品。 当前样本中，$10–20 档每 100
            款约有 {Math.round(middleBand.highShare ?? 0)} 款达到这一标准，$5 以下约有{' '}
            {Math.round(lowBand.highShare ?? 0)} 款。
          </p>
          <div className={styles.chartGrid}>
            <figure className={styles.panel}>
              <figcaption>
                <h4>评测热度</h4>
                <span>每款总评测数的中位数 · 条</span>
              </figcaption>
              <LiveChart
                input={{
                  type: 'column',
                  label: false,
                  data: view.bands.flatMap((band) =>
                    band.medianReviews === null
                      ? []
                      : [{ category: band.label, value: band.medianReviews }],
                  ),
                }}
                theme={chartTheme}
                height={260}
                translateInput={false}
                label="各价格带每款游戏累计评测数的中位数，具体数值见下方数据表"
              />
            </figure>
            <figure className={styles.panel}>
              <figcaption>
                <h4>高口碑覆盖</h4>
                <span>高口碑作品数 / 档内作品数 · %</span>
              </figcaption>
              <LiveChart
                input={{
                  type: 'column',
                  label: false,
                  data: view.bands.flatMap((band) =>
                    band.highShare === null
                      ? []
                      : [{ category: band.label, value: band.highShare }],
                  ),
                  annotations:
                    comparable.length > 0
                      ? [
                          {
                            type: 'highlight',
                            data: {
                              category:
                                middleBand.count >= 30 ? middleBand.label : bestReputation.label,
                            },
                            style: { dimOpacity: 0.4 },
                          },
                        ]
                      : [],
                }}
                theme={chartTheme}
                height={260}
                translateInput={false}
                label="各价格带高口碑作品的占比，定义为好评率至少95%且总评测至少500条"
              />
            </figure>
          </div>
          <aside className={styles.finding}>
            <span>再看评测热度</span>
            <p>
              {bestReputation && mostReviewed ? (
                <>
                  <strong>{mostReviewed.label}</strong> 档的评测中位数最高，达到{' '}
                  <strong>{count(mostReviewed.medianReviews ?? 0)} 条</strong>。 高口碑占比最高的是{' '}
                  {bestReputation.label} 档，{count(bestReputation.count)} 款中有{' '}
                  {bestReputation.highCount} 款达标。
                </>
              ) : (
                '调低评测门槛，可以查看更完整的价格带对照。'
              )}
            </p>
          </aside>
          <GameExamples games={view.spotlights.price} />
          <details className={styles.details}>
            <summary>查看价格带样本量与好评率分布</summary>
            <div
              className={styles.tableScroll}
              tabIndex={0}
              role="region"
              aria-label="价格带统计数据"
            >
              <table>
                <caption>Q1–Q3 展示中间一半游戏的好评率范围。</caption>
                <thead>
                  <tr>
                    <th scope="col">价格带</th>
                    <th scope="col">作品数</th>
                    <th scope="col">评测中位数</th>
                    <th scope="col">好评率 Q1–Q3</th>
                    <th scope="col">高口碑数 / 占比</th>
                  </tr>
                </thead>
                <tbody>
                  {view.bands.map((band) => (
                    <tr key={band.label}>
                      <th scope="row">{band.label}</th>
                      <td>{count(band.count)}</td>
                      <td>{band.medianReviews === null ? '无数据' : count(band.medianReviews)}</td>
                      <td>
                        {percent(band.q1Rating)}–{percent(band.q3Rating)}
                      </td>
                      <td>
                        {band.highCount} / {percent(band.highShare)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <p className={styles.footnote}>
            $0–5 指大于 $0、低于 $5，其余价格带包含下限。零价格包含免费与缺价记录，单列展示。
          </p>
        </section>

        <section id="steam-ea" className={styles.chapter} aria-labelledby="steam-ea-heading">
          <div className={styles.chapterHeading}>
            <span className={styles.chapterNumber}>02</span>
            <div>
              <p className={styles.kicker}>抢先体验与口碑</p>
              <h3 id="steam-ea-heading" data-steam-ea-finding>
                {eaHeadline}
              </h3>
            </div>
          </div>
          <p className={styles.sectionIntro}>
            {eaGroup && otherGroup ? (
              <>
                在 {eaFocus.label} 档，{count(eaGroup.count)} 款带 EA 标记游戏的平均好评率为{' '}
                {percent(eaGroup.meanRating)}，{count(otherGroup.count)} 款无 EA 标记游戏为{' '}
                {percent(otherGroup.meanRating)}。
                再切换到万评作品率，看看累计评测突破一万条的游戏各占多少。
              </>
            ) : (
              '选择全部年份，可以查看各价格带的 EA 分组表现。'
            )}
          </p>
          <div className={styles.eaLayout}>
            <figure className={styles.panel}>
              <figcaption>
                <h4>付费价格带内的 EA 对照</h4>
                <span>每组至少 30 款才绘图</span>
              </figcaption>
              <div className={styles.segmented} role="group" aria-label="EA 对比指标">
                <button
                  type="button"
                  aria-pressed={eaMetric === 'rating'}
                  onClick={() => setEaMetric('rating')}
                >
                  平均好评率
                </button>
                <button
                  type="button"
                  aria-pressed={eaMetric === 'hits'}
                  onClick={() => setEaMetric('hits')}
                >
                  万评作品率
                </button>
              </div>
              {eaChart.length > 0 ? (
                <LiveChart
                  input={{
                    type: 'column',
                    group: true,
                    label: false,
                    data: eaChart,
                    axisYTitle: '%',
                  }}
                  theme={chartTheme}
                  height={300}
                  translateInput={false}
                  label={`按付费价格带比较带EA标记与无EA标记作品的${eaMetric === 'rating' ? '平均好评率' : '万评作品率'}，样本不足30款的组不绘图`}
                />
              ) : (
                <p className={styles.empty}>选择全部年份，查看更多游戏。</p>
              )}
            </figure>
            <aside className={styles.context}>
              <span className={styles.contextLabel}>同一档，再看万评率</span>
              {eaGroup && otherGroup ? (
                <>
                  <h4>
                    {percent(eaGroup.hitShare)} <span>vs</span> {percent(otherGroup.hitShare)}
                  </h4>
                  <p>
                    {eaFocus.label} 档中，带 EA 标记组有 {eaGroup.hitCount} 款达到一万条评测，无 EA
                    标记组有 {otherGroup.hitCount} 款。
                  </p>
                  <p>
                    {Math.abs((eaGroup.hitShare ?? 0) - (otherGroup.hitShare ?? 0)) < 1
                      ? '两组的万评率相差不到 1 个百分点，热度表现接近。'
                      : `${(eaGroup.hitShare ?? 0) > (otherGroup.hitShare ?? 0) ? '带 EA 标记组' : '无 EA 标记组'}的万评率更高，相差 ${Math.abs((eaGroup.hitShare ?? 0) - (otherGroup.hitShare ?? 0)).toFixed(1)} 个百分点。`}
                  </p>
                </>
              ) : (
                <p>选择全部年份，看看口碑和评测热度分别落在哪一组。</p>
              )}
            </aside>
          </div>
          <GameExamples games={view.spotlights.ea} />
          <details className={styles.details}>
            <summary>查看 EA 分组样本与万评作品数</summary>
            <div
              className={styles.tableScroll}
              tabIndex={0}
              role="region"
              aria-label="EA分组统计数据"
            >
              <table>
                <caption>每组达到 30 款时显示比率。</caption>
                <thead>
                  <tr>
                    <th scope="col">价格带</th>
                    <th scope="col">状态</th>
                    <th scope="col">作品数</th>
                    <th scope="col">平均好评率</th>
                    <th scope="col">万评作品数</th>
                    <th scope="col">万评率</th>
                  </tr>
                </thead>
                <tbody>
                  {eaRows.map((row) => (
                    <tr key={`${row.label}-${row.group}`}>
                      <th scope="row">{row.label}</th>
                      <td>{row.group}</td>
                      <td>{count(row.count)}</td>
                      <td>{row.count < 30 ? '—' : percent(row.meanRating)}</td>
                      <td>{row.hitCount}</td>
                      <td>{row.count < 30 ? '—' : percent(row.hitShare)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>

        <section id="steam-tags" className={styles.chapter} aria-labelledby="steam-tags-heading">
          <div className={styles.chapterHeading}>
            <span className={styles.chapterNumber}>03</span>
            <div>
              <p className={styles.kicker}>六个标签的对照</p>
              <h3 id="steam-tags-heading" data-steam-tag-finding>
                {tagHeadline}
              </h3>
            </div>
          </div>
          <p className={styles.sectionIntro}>
            {bestTag && lowestTag ? (
              <>
                {tagNames[bestTag.tag]}标签中，好评率达到 90% 的游戏占{' '}
                {percent(bestTag.positive90Share)}，{tagNames[lowestTag.tag]}标签为{' '}
                {percent(lowestTag.positive90Share)}。
                图中越靠上，高分游戏的比例越高；越靠右，价格中位数越高。
              </>
            ) : (
              '把六个标签的价格和高分比例放在一起，看看它们各自的位置。'
            )}
          </p>
          <div className={styles.tagLayout}>
            <figure className={styles.panel}>
              <figcaption>
                <h4>价格 × 高分覆盖</h4>
                <span>每个气泡代表一个标签</span>
              </figcaption>
              {tagPoints.length > 0 ? (
                <LiveChart
                  input={{
                    type: 'scatter',
                    data: tagPoints,
                    axisXTitle: '价格中位数（美元）',
                    axisYTitle: '≥90% 好评作品占比（%）',
                  }}
                  theme={chartTheme}
                  height={350}
                  translateInput={false}
                  label="六个游戏标签的价格中位数与好评率至少90%的作品占比，气泡面积表示样本量"
                />
              ) : (
                <p className={styles.empty}>选择更多游戏，查看标签对照。</p>
              )}
            </figure>
            <div className={styles.tagList}>
              {view.tags.map((tag) => (
                <div key={tag.tag} className={styles.tagItem}>
                  <div>
                    <h4>{tagNames[tag.tag]}</h4>
                    <span>
                      {tag.tag} · {count(tag.count)} 款
                    </span>
                  </div>
                  <div>
                    <strong>{price(tag.medianPrice)}</strong>
                    <span>
                      {tag.count < 30
                        ? `${tag.count} 款作品`
                        : `${percent(tag.positive90Share)} 高分率`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {priciestTag && (
            <aside className={styles.finding}>
              <span>哪个标签卖得更贵？</span>
              <p>
                六个标签中，<strong>{tagNames[priciestTag.tag]}</strong>的价格中位数最高，为{' '}
                <strong>{price(priciestTag.medianPrice)}</strong>
                。气泡面积表示游戏数量，同一款游戏可以带有多个标签。
              </p>
            </aside>
          )}
          <GameExamples games={view.spotlights.tags} />
        </section>
        <section className={styles.method} aria-labelledby="steam-method-heading">
          <details className={styles.details} aria-labelledby="steam-method-heading">
            <summary id="steam-method-heading">数据怎么算？</summary>
            <p>
              从 {count(data.provenance.sourceRows)} 条记录中筛选带 Indie
              标签、有评测的游戏，再按软件分类排除 {count(data.provenance.excludedSoftware)}{' '}
              条记录，得到 {count(data.provenance.indieReviewed)} 款研究样本。
            </p>
            <p>
              好评率 = 好评数 ÷ 总评测数。高口碑作品需好评率 ≥95% 且总评测 ≥500 条；高分率指好评率
              ≥90% 的作品占比；万评率指总评测 ≥10,000 条的作品占比。
            </p>
            <p>
              价格使用采集时的美元售价，包含当时折扣；折前价格视图使用有折前价格记录的游戏。评测数为累计记录，EA
              分组依据采集时的 Early Access 标记。平均好评率按游戏等权计算。
            </p>
            <p>
              文字比较采用至少 30 款作品的分组。来源为{' '}
              <a
                href={`${data.provenance.source}/tree/${data.provenance.revision}`}
                target="_blank"
                rel="noreferrer"
              >
                FronkonGames 固定数据快照
              </a>
              ，获取于 {data.provenance.accessed}。游戏简介依据对应的 Steam 商店页面。
            </p>
          </details>
        </section>
        <footer className={styles.footer}>
          <span>来源：FronkonGames · Steam / SteamSpy · 获取于 2026-12-13</span>
        </footer>
      </div>
    </article>
  );
}
