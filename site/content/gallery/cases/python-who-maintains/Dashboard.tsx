'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import styles from '../../../../app/gallery/official-example.module.css';
import { cn } from '../../../../app/lib/cn';
import local from './Dashboard.module.css';
import {
  CATEGORIES,
  CATEGORY_LABEL,
  fetchedAt,
  median,
  repos,
  TIER_LABEL,
  type CategoryKey,
  type RepoStats,
  type Tier,
} from './data';
import { ledgerChartTheme, ledgerPalette, tierColors } from './theme';

type MetricKey = 'top10' | 'top1';

const number = (value: number) => value.toLocaleString('zh-CN');
const pct = (value: number, digits = 1) => `${(value * 100).toFixed(digits)}%`;

const DEFAULT_REPO = 'fastapi/fastapi';
const TIER_ORDER: Tier[] = ['high', 'mid', 'low'];

const cssVars = {
  '--demo-paper': ledgerPalette.paper,
  '--demo-surface': ledgerPalette.surface,
  '--demo-ink': ledgerPalette.ink,
  '--demo-muted': ledgerPalette.muted,
  '--demo-rule': ledgerPalette.rule,
  '--demo-accent': ledgerPalette.accent,
  '--demo-signal': ledgerPalette.surface,
  '--demo-tint': '#ecd49b',
  '--demo-rust': ledgerPalette.rust,
  '--demo-gold': ledgerPalette.gold,
} as CSSProperties;

const shareOf = (repo: RepoStats, metric: MetricKey) =>
  metric === 'top10' ? repo.top10Share : repo.top1Share;

const average = (list: RepoStats[], pick: (repo: RepoStats) => number) =>
  list.length ? list.reduce((sum, repo) => sum + pick(repo), 0) / list.length : 0;

export default function PythonMaintainersDashboard() {
  const [category, setCategory] = useState<CategoryKey | 'all'>('all');
  const [metric, setMetric] = useState<MetricKey>('top10');
  const [selected, setSelected] = useState(DEFAULT_REPO);

  const scope = useMemo(
    () => repos.filter((repo) => category === 'all' || repo.category === category),
    [category],
  );
  const shown = useMemo(
    () => [...scope].sort((left, right) => shareOf(right, metric) - shareOf(left, metric)),
    [scope, metric],
  );
  /** 独立按第 1 名占比取最高，不随“排行依据”切换 */
  const top1Lead = useMemo(
    () => [...scope].sort((left, right) => right.top1Share - left.top1Share)[0],
    [scope],
  );

  const selectedRepo = repos.find((repo) => repo.slug === selected) ?? repos[0];
  const selectedCategoryLabel = CATEGORY_LABEL[selectedRepo.category];
  const accounts = selectedRepo.accounts.slice(0, 6);

  const shareBar = {
    type: 'bar' as const,
    label: { format: '.1f' },
    data: shown.map((repo) => ({
      category: repo.name,
      value: Number((shareOf(repo, metric) * 100).toFixed(1)),
    })),
    axisXTitle: '项目',
    axisYTitle: metric === 'top10' ? '前 10 名贡献者占比（%）' : '第 1 名贡献者占比（%）',
  };

  const scatterData = TIER_ORDER.flatMap((tier) =>
    repos
      .filter((repo) => repo.tier === tier)
      .map((repo) => ({
        x: repo.contributorCount,
        y: Number((repo.top10Share * 100).toFixed(1)),
        size: repo.stars,
        group: TIER_LABEL[tier],
      })),
  );
  const scatterChart = {
    type: 'scatter' as const,
    data: scatterData,
    axisXTitle: '贡献者数（含匿名提交者，分页统计）',
    axisYTitle: '前 10 名贡献者占比（%）',
    style: { palette: [tierColors.high, tierColors.mid, tierColors.low] },
  };

  const detailBar = {
    type: 'bar' as const,
    label: false,
    data: accounts.map((account) => ({
      category: account.login,
      value: account.contributions,
    })),
    axisXTitle: 'GitHub 账号',
    axisYTitle: '默认分支提交数（次）',
  };

  const medianTop10 = median(shown.map((repo) => repo.top10Share));
  const highCount = shown.filter((repo) => repo.tier === 'high').length;

  const bands = useMemo(() => {
    const band = (min: number, max: number) => {
      const list = repos.filter(
        (repo) => repo.contributorCount >= min && repo.contributorCount < max,
      );
      return {
        n: list.length,
        avgTop10: average(list, (repo) => repo.top10Share),
        min: min,
        max: max,
      };
    };
    return [band(0, 1000), band(1000, 3000), band(3000, Number.MAX_SAFE_INTEGER)];
  }, []);

  const soloLeaders = useMemo(
    () => [...repos].sort((left, right) => right.top1Share - left.top1Share).slice(0, 3),
    [],
  );
  const largeScale = useMemo(
    () =>
      repos
        .filter((repo) => repo.contributorCount >= 2000)
        .sort((left, right) => right.top10Share - left.top10Share),
    [],
  );
  const largeConcentrated = largeScale[0];
  const largeDispersed = largeScale[largeScale.length - 1];

  const [first, second, third] = selectedRepo.accounts;

  return (
    <article className={cn(styles.frame, styles.dashboard, local.sheet)} style={cssVars}>
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>Python 维护名册 / MAINTAINERS&apos; LEDGER</span>
          <span>
            GitHub 公开快照 {fetchedAt} · {repos.length} 个常见库 · REST API
          </span>
        </div>
        <div className={styles.hero}>
          <div>
            <h2>热门 Python 库，是几个人在扛？</h2>
            <p>
              把 24 个常被用到的 Python 库和框架放在同一张表上：看每个项目的默认分支提交，
              有多少集中在前 1 名、前 10 名贡献者手里，以及“贡献者越多是否就越分散”。
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>前 10 名贡献者 ≥ 85% 提交量的项目</span>
            <strong>
              {repos.filter((repo) => repo.tier === 'high').length}{' '}
              <small>/ {repos.length} 个</small>
            </strong>
            <span>全部项目的中位值 {pct(median(repos.map((repo) => repo.top10Share)))}</span>
          </div>
        </div>
      </header>

      <div className={styles.dashboardLayout}>
        <aside className={styles.controls} aria-label="筛选与口径">
          <p className={styles.controlLabel}>筛选</p>
          <div className={styles.filters} role="group" aria-label="名册筛选">
            <div className={styles.filter}>
              <label htmlFor="python-domain-filter">领域</label>
              <select
                id="python-domain-filter"
                value={category}
                onChange={(event) => setCategory(event.target.value as CategoryKey | 'all')}
              >
                <option value="all">全部领域（{repos.length}）</option>
                {CATEGORIES.map(({ key, label }) => (
                  <option key={key} value={key}>
                    {label}（{repos.filter((repo) => repo.category === key).length}）
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.filter}>
              <label htmlFor="python-metric-filter">排行依据</label>
              <select
                id="python-metric-filter"
                value={metric}
                onChange={(event) => setMetric(event.target.value as MetricKey)}
              >
                <option value="top10">前 10 名贡献者占比</option>
                <option value="top1">第 1 名贡献者占比</option>
              </select>
            </div>
          </div>
          <div className={styles.controlSummary}>
            <p className={styles.muted} role="status">
              {category === 'all' ? '全部领域' : CATEGORY_LABEL[category]} · {shown.length} 个项目
            </p>
            <button
              type="button"
              className={styles.reset}
              disabled={category === 'all' && metric === 'top10'}
              onClick={() => {
                setCategory('all');
                setMetric('top10');
              }}
            >
              重置筛选
            </button>
          </div>
          <p className={local.hint}>
            排行和图表随筛选变化；点击下方 04 表格里的项目名，可以切换 03 的头部贡献者档案。
          </p>
        </aside>

        <div className={styles.body}>
          <dl className={cn(styles.metrics, styles.dashboardMetrics)}>
            <div>
              <dt>纳入项目</dt>
              <dd>
                {shown.length} <small>/ {repos.length} 个</small>
              </dd>
            </div>
            <div>
              <dt>前 10 名占比中位数</dt>
              <dd>{pct(medianTop10)}</dd>
            </div>
            <div>
              <dt>高度集中（≥ 85%）</dt>
              <dd>
                {highCount} <small>个</small>
              </dd>
            </div>
            <div>
              <dt>第 1 名占比最高</dt>
              <dd>
                {top1Lead.name} <small>{pct(top1Lead.top1Share)}</small>
              </dd>
            </div>
          </dl>

          <div className={cn(styles.chartRow, local.chartRow)}>
            <section className={styles.chartBox} aria-labelledby="python-share-heading">
              <div className={styles.chartHead}>
                <h3 id="python-share-heading">
                  <span aria-hidden="true">01</span>
                  {metric === 'top10' ? '前 10 名贡献者占了多少提交' : '第 1 名贡献者占了多少提交'}
                </h3>
                <p>
                  {category === 'all' ? '全部领域' : CATEGORY_LABEL[category]} · 单位：% ·
                  按占比从高到低
                </p>
              </div>
              <p className={local.chartNote}>
                分母为该项目前 100 名贡献者中可识别的 GitHub
                账号提交数合计（剔除机器人与匿名邮箱条目）。
              </p>
              <LiveChart
                input={shareBar}
                theme={ledgerChartTheme}
                label={`${category === 'all' ? '全部领域' : CATEGORY_LABEL[category]}各项目${
                  metric === 'top10' ? '前 10 名' : '第 1 名'
                }贡献者提交占比条形图`}
                height={Math.max(240, shown.length * 26 + 70)}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="python-scale-heading">
              <div className={styles.chartHead}>
                <h3 id="python-scale-heading">
                  <span aria-hidden="true">02</span>
                  贡献者越多，越分散吗？
                </h3>
                <p>横轴：贡献者数 · 纵轴：前 10 名占比 · 点大小：Star 数</p>
              </div>
              <p className={local.chartNote}>
                横轴为 contributors 分页统计的贡献者总数，含未关联 GitHub 账号的匿名邮箱提交者；
                颜色按前 10 名占比分档：高度集中（≥ 85%）、较集中（70–85%）、相对分散（&lt; 70%）。
              </p>
              <LiveChart
                input={scatterChart}
                theme={ledgerChartTheme}
                label="各项目贡献者数与前 10 名贡献占比的散点图，点大小表示 Star 数，颜色表示集中档位"
                height={420}
                translateInput={false}
              />
              <p className={local.chartNote}>
                越靠右下，说明社区越大、产出越分散；越靠左上，说明贡献者不多且集中在少数人。
              </p>
            </section>
          </div>

          <section className={local.detail} aria-labelledby="python-detail-heading">
            <div className={local.detailHead}>
              <h3 id="python-detail-heading">
                <span className={local.step} aria-hidden="true">
                  03
                </span>
                项目档案：{selectedRepo.name}
              </h3>
              <div className={local.picker}>
                <label htmlFor="python-repo-select">切换项目</label>
                <select
                  id="python-repo-select"
                  value={selectedRepo.slug}
                  onChange={(event) => setSelected(event.target.value)}
                >
                  {CATEGORIES.map(({ key, label }) => (
                    <optgroup key={key} label={label}>
                      {repos
                        .filter((repo) => repo.category === key)
                        .map((repo) => (
                          <option key={repo.slug} value={repo.slug}>
                            {repo.name}（{pct(repo.top10Share)}）
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>

            <div className={local.detailGrid}>
              <div>
                <LiveChart
                  input={detailBar}
                  theme={ledgerChartTheme}
                  label={`${selectedRepo.name} 提交数最多的前 ${accounts.length} 个 GitHub 账号`}
                  height={260}
                  translateInput={false}
                />
              </div>
              <div>
                <div className={local.badges}>
                  <span className={local.badge}>{selectedCategoryLabel}</span>
                  <span className={local.badge}>
                    <strong>{number(selectedRepo.stars)}</strong> Stars
                  </span>
                  <span className={local.badge}>
                    贡献者数 <strong>{number(selectedRepo.contributorCount)}</strong>（含匿名）
                  </span>
                  <span className={local.badge}>
                    档位{' '}
                    <span className={local.tier} data-tier={selectedRepo.tier}>
                      {TIER_LABEL[selectedRepo.tier]}
                    </span>
                  </span>
                </div>
                <p className={local.finding}>
                  <strong>{selectedRepo.slug}</strong> 的前 100 名贡献者中有{' '}
                  <strong>{selectedRepo.accounts.length}</strong> 个可识别 GitHub 账号；
                  <strong> {first.login}</strong> 一人提交了{' '}
                  <strong>{number(first.contributions)}</strong> 次，占这{' '}
                  {selectedRepo.accounts.length} 个账号提交量的{' '}
                  <strong>{pct(selectedRepo.top1Share)}</strong>；前 10 名合计占{' '}
                  <strong>{pct(selectedRepo.top10Share)}</strong>。
                </p>
                <p className={local.finding}>
                  {second && third ? (
                    <>
                      第二名 {second.login}（{number(second.contributions)} 次）与第三名{' '}
                      {third.login}（{number(third.contributions)} 次）合计{' '}
                      {number(second.contributions + third.contributions)} 次，
                      {selectedRepo.top1Share >= 0.5
                        ? '仍低于头名一人。'
                        : `约为头名的 ${((second.contributions + third.contributions) / first.contributions).toFixed(1)} 倍。`}
                    </>
                  ) : null}
                </p>
                <ul className={local.accountList} aria-label="前 6 名贡献者">
                  {accounts.map((account, index) => (
                    <li key={account.login}>
                      <span>
                        {index + 1}. <b>{account.login}</b>
                      </span>
                      <span>
                        {number(account.contributions)} 次 ·{' '}
                        {pct(account.contributions / selectedRepo.accounted)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section
            className={cn(styles.tableBox, local.tableBox)}
            aria-labelledby="python-table-heading"
          >
            <div className={local.tableTitle}>
              <h3 id="python-table-heading">
                <span
                  style={{
                    marginInlineEnd: 7,
                    background: 'var(--demo-tint)',
                    padding: '2px 5px',
                    fontSize: 12,
                  }}
                  aria-hidden="true"
                >
                  04
                </span>
                项目明细（{shown.length} 个）
              </h3>
              <p>按当前排行依据排序 · 点击项目名切换到 03</p>
            </div>
            <div className={local.tableScroll}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">项目</th>
                    <th scope="col">领域</th>
                    <th scope="col">贡献者数</th>
                    <th scope="col">Stars</th>
                    <th scope="col">头号贡献者</th>
                    <th scope="col">前 10 名占比</th>
                    <th scope="col">档位</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((repo) => (
                    <tr
                      key={repo.slug}
                      className={local.tableRow}
                      data-selected={repo.slug === selectedRepo.slug}
                    >
                      <td>
                        <button
                          type="button"
                          className={local.repoBtn}
                          aria-pressed={repo.slug === selectedRepo.slug}
                          onClick={() => setSelected(repo.slug)}
                        >
                          {repo.name}
                        </button>
                      </td>
                      <td>{CATEGORY_LABEL[repo.category]}</td>
                      <td className={local.num}>{number(repo.contributorCount)}</td>
                      <td className={local.num}>{number(repo.stars)}</td>
                      <td className={local.num}>
                        {repo.accounts[0].login} · {pct(repo.top1Share)}
                      </td>
                      <td className={local.num}>
                        <strong>{pct(repo.top10Share)}</strong>
                      </td>
                      <td>
                        <span className={local.tier} data-tier={repo.tier}>
                          {TIER_LABEL[repo.tier]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={local.notes} aria-labelledby="python-notes-heading">
            <h3 id="python-notes-heading">三个发现</h3>
            <p className={local.notesLead}>
              以下数字均由 data.json 现场计算；领域与项目是人工挑选的 24 个常见库，不是随机抽样。
            </p>
            <div className={local.noteGrid}>
              <div className={local.noteCard}>
                <h4>社区越小，越靠头部几个人</h4>
                <p>
                  贡献者少于 1,000 人的 {bands[0].n} 个项目，前 10 名占比平均{' '}
                  <strong>{pct(bands[0].avgTop10)}</strong>；1,000–2,999 人的 {bands[1].n}{' '}
                  个项目平均 <strong>{pct(bands[1].avgTop10)}</strong>；3,000 人以上的 {bands[2].n}{' '}
                  个项目平均只有 <strong>{pct(bands[2].avgTop10)}</strong>。
                </p>
              </div>
              <div className={local.noteCard}>
                <h4>“一个人扛大头”并不罕见</h4>
                <p>
                  按头号贡献者占比排，最高的三个是{' '}
                  {soloLeaders.map((repo, index) => (
                    <span key={repo.slug}>
                      {index > 0 ? '、' : ''}
                      {repo.name}（{repo.accounts[0].login}，<strong>{pct(repo.top1Share)}</strong>
                      ）
                    </span>
                  ))}
                  。在它们的前 100 名账号里，头名一人的提交量就超过了其余所有人合计。
                </p>
              </div>
              <div className={local.noteCard}>
                <h4>大社区也不自动分散</h4>
                <p>
                  贡献者 ≥ 2,000 人的项目里，前 10 名占比最高的是 {largeConcentrated.name}（
                  {number(largeConcentrated.contributorCount)} 人，
                  <strong>{pct(largeConcentrated.top10Share)}</strong>）；最低的{' '}
                  {largeDispersed.name}（{number(largeDispersed.contributorCount)} 人）为{' '}
                  <strong>{pct(largeDispersed.top10Share)}</strong>
                  。贡献者规模与集中度相关，但不是一句话能概括的。
                </p>
              </div>
            </div>
          </section>

          <section className={local.method} aria-labelledby="python-method-heading">
            <h3 id="python-method-heading">口径与方法</h3>
            <ul>
              <li>
                数据：GitHub REST API 的仓库与 contributors 接口，快照日期 {fetchedAt}；24
                个项目按领域人工挑选（Web 与接口 7、数据科学 5、AI 与 LLM 3、开发工具 4、应用与任务
                5）， 不是按 Star 排行的随机样本。
              </li>
              <li>
                “贡献数”是 contributors 接口返回的默认分支提交数，每个项目只取前 100
                名。占比计算时剔除机器人（<code>type=Bot</code> 或登录名以 bot
                结尾）与匿名邮箱条目； “贡献者数”则由分页 Link 头定位末页并读取末页实际条数，
                按（末页 − 1）× 100 + 末页条数 计算，包含匿名提交者，因此与占比分母口径不同。
              </li>
              <li>
                第 1 名 / 前 10 名占比 = 对应账号提交数 ÷ 前 100 名内 GitHub 账号提交数合计；档位：≥
                85% 高度集中、70–85% 较集中、&lt; 70% 相对分散。
              </li>
              <li>
                提交数不等于决策权或代码所有权：合并提交、账号合并与机器人都会影响归因；数据是单日快照，
                Star 与贡献者数会随时间变化。
              </li>
              <li>
                复算：在本目录下运行 <code>node scripts/fetch_data.mjs data.json</code>{' '}
                即可重新抓取快照；所有指标在 <code>data.ts</code> 里现场计算，未手工改数。
              </li>
            </ul>
            <p className={local.methodMeta}>
              {repos.length} 个项目 ·{' '}
              {number(repos.reduce((sum, repo) => sum + repo.contributorCount, 0))}{' '}
              名贡献者（分页统计，含匿名提交者） · 前 100 名共{' '}
              {number(repos.reduce((sum, repo) => sum + repo.accounts.length, 0))} 个可识别 GitHub
              账号
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
