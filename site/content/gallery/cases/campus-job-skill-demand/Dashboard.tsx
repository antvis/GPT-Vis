'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import styles from '../../../../app/gallery/official-example.module.css';
import { cn } from '../../../../app/lib/cn';
import localStyles from './Dashboard.module.css';
import data from './data.json';
import { chartTheme } from './theme';

type SkillRow = {
  skill_id: string;
  name: string;
  job_count: number;
  share_all: number;
  share_matched: number;
  requirement_job_count: number;
  duty_only_job_count: number;
  section_unknown_job_count: number;
};

type DistRow = { label: string; count: number; share: number };

type Slice = {
  sample_size: number;
  matched_jobs: number;
  matched_share: number;
  skills: SkillRow[];
  education_dist: DistRow[];
  experience_dist: DistRow[];
  recruitment_type_dist: DistRow[];
};

type Aggregate = {
  meta: {
    generated_at: string;
    sample_size: number;
    source_count: number;
    company_count: number;
    skill_dictionary_size: number;
    collected_at: string;
    scope: string;
  };
  coverage: {
    skill_matched_jobs: number;
    skill_matched_share: number;
    skill_unmatched_jobs: number;
    missing_location_jobs: number;
  };
  groups: {
    overall: Slice;
    by_source: Record<string, Slice>;
    by_recruitment: Record<string, Slice>;
    by_cell: Record<string, Slice>;
  };
  source_dist: {
    source_key: string;
    name: string;
    company: string;
    count: number;
    share: number;
  }[];
  recruitment_type_dist: DistRow[];
  company_top: DistRow[];
  location_top: DistRow[];
};

const aggregate = data as unknown as Aggregate;
const EMPTY_SLICE: Slice = {
  sample_size: 0,
  matched_jobs: 0,
  matched_share: 0,
  skills: [],
  education_dist: [],
  experience_dist: [],
  recruitment_type_dist: [],
};

const number = (value: number) => value.toLocaleString('zh-CN');
const percent = (value: number) => `${value.toFixed(1)}%`;

const sourceOptions = [
  { value: 'all', label: '全部渠道' },
  ...aggregate.source_dist.map((row) => ({ value: row.source_key, label: row.company })),
];

const recruitmentOrder = ['校招', '实习', '校招/实习（未区分）'];
const recruitmentOptions = [
  { value: 'all', label: '全部招聘类型' },
  ...recruitmentOrder
    .filter((label) => aggregate.recruitment_type_dist.some((row) => row.label === label))
    .map((label) => ({ value: label, label })),
];

const TOP_SKILLS = 12;
const HEAT_SKILLS = 8;
const SECTION_SKILLS = 6;

export default function CampusJobSkillDashboard() {
  const [source, setSource] = useState('all');
  const [recruitment, setRecruitment] = useState('all');
  const [metricMode, setMetricMode] = useState<'all' | 'matched'>('all');

  const overall = aggregate.groups.overall;

  const slice: Slice = useMemo(() => {
    if (source === 'all' && recruitment === 'all') return overall;
    if (source === 'all') return aggregate.groups.by_recruitment[recruitment] ?? EMPTY_SLICE;
    if (recruitment === 'all') return aggregate.groups.by_source[source] ?? EMPTY_SLICE;
    return aggregate.groups.by_cell[`${source}|${recruitment}`] ?? EMPTY_SLICE;
  }, [source, recruitment, overall]);

  const sourceLabel =
    source === 'all'
      ? '全部渠道'
      : (sourceOptions.find((option) => option.value === source)?.label ?? source);
  const scopeLabel =
    source === 'all' && recruitment === 'all'
      ? '全部渠道'
      : `${sourceLabel} · ${recruitment === 'all' ? '全部招聘类型' : recruitment}`;

  const topSkills = slice.skills.slice(0, TOP_SKILLS);
  const sliceTopSkill = slice.skills[0];
  const shareField = metricMode === 'all' ? 'share_all' : 'share_matched';
  const shareBaseLabel = metricMode === 'all' ? '全部清洗岗位' : '至少命中一项技能的岗位';
  const shareBaseShort = metricMode === 'all' ? '全部岗位' : '命中岗位';

  // For GPT-Vis bar charts the category axis is rendered vertically: axisXTitle = category, axisYTitle = value.
  const barChart = {
    type: 'bar' as const,
    label: { format: '.1f' },
    data: topSkills.map((row) => ({
      category: row.name,
      value: row[shareField],
    })),
    axisXTitle: '技能',
    axisYTitle: `% 岗位数（分母：${shareBaseLabel}）`,
  };

  // Heatmap always shows all four channels as context; every cell is present, including zero hits.
  const heatSkills = overall.skills.slice(0, HEAT_SKILLS);
  const heatmapData = heatSkills.flatMap((skill) =>
    aggregate.source_dist.flatMap((src) => {
      const srcSlice = aggregate.groups.by_source[src.source_key];
      const hit = srcSlice?.skills.find((row) => row.skill_id === skill.skill_id);
      const value = hit ? hit[shareField] : 0;
      return [
        {
          row: skill.name,
          column: src.company,
          value,
          label: `${value.toFixed(1)}%`,
        },
      ];
    }),
  );
  const heatDenominatorNote = aggregate.source_dist
    .map((src) => `${src.company} ${number(src.count)} 条`)
    .join(' · ');

  // Source distribution for the current recruitment-type filter, or overall when no type filter is set.
  const sourceCounts =
    recruitment === 'all'
      ? aggregate.source_dist.map((src) => ({ label: src.company, count: src.count }))
      : aggregate.source_dist.map((src) => {
          const cell = aggregate.groups.by_cell[`${src.source_key}|${recruitment}`];
          return { label: src.company, count: cell?.sample_size ?? 0 };
        });
  const sourceChart = {
    type: 'bar' as const,
    label: false,
    data: sourceCounts.map((row) => ({ category: row.label, value: row.count })),
    axisXTitle: '招聘渠道',
    axisYTitle: '岗位数（条）',
  };

  // Section breakdown for the top skills in the current slice.
  const sectionSkills = slice.skills.slice(0, SECTION_SKILLS);
  const sectionChart = {
    type: 'column' as const,
    stack: true,
    label: false,
    data: sectionSkills.flatMap((row) => [
      { category: row.name, group: '任职要求段', value: row.requirement_job_count },
      { category: row.name, group: '仅职责段', value: row.duty_only_job_count },
      { category: row.name, group: '段落未识别', value: row.section_unknown_job_count },
    ]),
    axisXTitle: '技能',
    axisYTitle: '岗位数（条）',
  };

  const recruitmentChart = {
    type: 'pie' as const,
    innerRadius: 0.6,
    label: false,
    data: slice.recruitment_type_dist.map((row) => ({ category: row.label, value: row.count })),
  };

  const topDistinct = [...slice.skills]
    .filter((row) => row.job_count >= 30)
    .sort(
      (left, right) =>
        right.requirement_job_count / right.job_count - left.requirement_job_count / left.job_count,
    )[0];

  const educationUnknown = overall.education_dist.find((row) => row.label === '未明确');
  const experienceUnknown = overall.experience_dist.find((row) => row.label === '未明确');
  const educationUnknownShare = educationUnknown?.share ?? 0;
  const experienceUnknownShare = experienceUnknown?.share ?? 0;

  const summaryText = (() => {
    if (!sliceTopSkill) return '当前没有技能命中记录。';
    const base = `当前筛选共 ${number(slice.sample_size)} 条岗位，${sliceTopSkill.name}出现在 ${number(sliceTopSkill.job_count)} 条（${percent(sliceTopSkill.share_all)}），技能命中 ${number(slice.matched_jobs)} 条（${percent(slice.matched_share)}）`;
    if (!topDistinct) return `${base}。`;
    const ratio = (topDistinct.requirement_job_count / topDistinct.job_count) * 100;
    return `${base}；在岗位数 ≥ 30 的技能里，${topDistinct.name}的“任职要求段命中”比例最高（${percent(ratio)}，样本 ${number(topDistinct.job_count)} 条）。`;
  })();

  const internshipRow = slice.recruitment_type_dist.find((row) => row.label === '实习');
  const isEmpty = slice.sample_size === 0;

  return (
    <article
      className={cn(styles.frame, styles.dashboard)}
      style={
        {
          '--demo-paper': '#f2f1ed',
          '--demo-surface': '#ffffff',
          '--demo-ink': '#171717',
          '--demo-muted': '#505050',
          '--demo-rule': '#dbdad5',
          '--demo-accent': '#0066cc',
          '--demo-signal': '#ffffff',
          '--demo-tint': '#ffdf67',
        } as CSSProperties
      }
      data-campus-job-dashboard
    >
      <header className={styles.masthead}>
        <div className={styles.issueLine}>
          <span>校招岗位 / 公开招聘接口聚合</span>
          <span>
            2026-12-17 快照 · {aggregate.meta.source_count} 个渠道 ·{' '}
            {number(aggregate.meta.sample_size)} 条岗位
          </span>
        </div>
        <div className={styles.hero}>
          <div>
            <h2>校招岗位，最看重什么能力？</h2>
            <p>
              把国聘、腾讯、网易、字节跳动公开招聘接口的校招/实习岗位放在一起，看高频技能、
              技能出现在“任职要求”还是“岗位职责”，以及不同招聘渠道之间的需求差异。数据为聚合统计，
              不含原始 JD。
            </p>
          </div>
          <div className={styles.heroStat}>
            <span>全部样本 · 技能命中岗位</span>
            <strong>
              {number(overall.matched_jobs)} <small>条 / {number(overall.sample_size)} 条</small>
            </strong>
            <span>技能覆盖率 {percent(overall.matched_share)}</span>
          </div>
        </div>
      </header>

      <div className={styles.dashboardLayout}>
        <aside className={styles.controls} aria-label="筛选范围">
          <p className={styles.controlLabel}>筛选范围</p>
          <div className={styles.filters} role="group" aria-label="驾驶舱筛选">
            <div className={styles.filter}>
              <label htmlFor="campus-source-filter">招聘渠道</label>
              <select
                id="campus-source-filter"
                value={source}
                onChange={(event) => setSource(event.target.value)}
              >
                {sourceOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.filter}>
              <label htmlFor="campus-recruitment-filter">招聘类型</label>
              <select
                id="campus-recruitment-filter"
                value={recruitment}
                onChange={(event) => setRecruitment(event.target.value)}
              >
                {recruitmentOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.controlSummary}>
            <p className={styles.muted} role="status">
              {scopeLabel} · {number(slice.sample_size)} 条岗位
            </p>
            <button
              type="button"
              className={styles.reset}
              disabled={source === 'all' && recruitment === 'all' && metricMode === 'all'}
              onClick={() => {
                setSource('all');
                setRecruitment('all');
                setMetricMode('all');
              }}
            >
              重置筛选
            </button>
          </div>
        </aside>

        <div className={styles.body}>
          {isEmpty ? (
            <p className={localStyles.emptyState} role="status">
              当前筛选组合在快照中没有岗位（例如该渠道没有该招聘类型的记录）。请调整渠道或招聘类型筛选。
            </p>
          ) : null}

          <dl className={cn(styles.metrics, styles.dashboardMetrics)}>
            <div>
              <dt>样本岗位数</dt>
              <dd>{number(slice.sample_size)}</dd>
            </div>
            <div>
              <dt>技能命中岗位</dt>
              <dd>
                {number(slice.matched_jobs)} <small>{percent(slice.matched_share)}</small>
              </dd>
            </div>
            <div>
              <dt>当前筛选 Top 1 技能</dt>
              <dd>
                {sliceTopSkill ? sliceTopSkill.name : '—'}{' '}
                <small>{sliceTopSkill ? percent(sliceTopSkill.share_all) : ''}</small>
              </dd>
            </div>
            <div>
              <dt>实习岗位占比（来源标签）</dt>
              <dd>
                {internshipRow ? percent(internshipRow.share) : '—'}{' '}
                <small>
                  {internshipRow ? `${number(internshipRow.count)} 条` : '当前筛选无实习'}
                </small>
              </dd>
            </div>
          </dl>

          <div className={styles.chartRow}>
            <section className={styles.chartBox} aria-labelledby="campus-top-skills">
              <div className={styles.chartHead}>
                <h3 id="campus-top-skills">
                  <span aria-hidden="true">01</span>高频技能 Top {TOP_SKILLS}
                </h3>
                <p>
                  {scopeLabel} · % 岗位数 · 分母：{shareBaseLabel}
                </p>
              </div>
              <div className={localStyles.segmented} role="group" aria-label="技能占比分母">
                <button
                  type="button"
                  aria-pressed={metricMode === 'all'}
                  onClick={() => setMetricMode('all')}
                >
                  占全部岗位
                </button>
                <button
                  type="button"
                  aria-pressed={metricMode === 'matched'}
                  onClick={() => setMetricMode('matched')}
                >
                  占命中岗位
                </button>
              </div>
              {topSkills.length > 0 ? (
                <LiveChart
                  input={barChart}
                  theme={chartTheme}
                  label={`${scopeLabel}出现比例最高的 ${topSkills.length} 项技能，分母为${shareBaseLabel}`}
                  height={360}
                  translateInput={false}
                />
              ) : (
                <p className={styles.muted}>当前筛选下没有技能命中记录。</p>
              )}
            </section>

            <section className={styles.chartBox} aria-labelledby="campus-skill-source">
              <div className={styles.chartHead}>
                <h3 id="campus-skill-source">
                  <span aria-hidden="true">02</span>技能 × 招聘渠道
                </h3>
                <p>全部四个渠道对照 · % {shareBaseShort} · 零命中显示 0.0%</p>
              </div>
              <LiveChart
                input={{
                  type: 'heatmap',
                  data: heatmapData,
                  axisXTitle: '招聘渠道',
                  axisYTitle: '技能',
                  label: { format: '.1f' },
                }}
                theme={chartTheme}
                label={`前 ${HEAT_SKILLS} 项技能在四个招聘渠道中的覆盖率热力图，零命中显示 0.0%`}
                height={360}
                translateInput={false}
              />
              <p className={localStyles.inlineNote}>
                每格 = 该渠道命中该技能的岗位数 ÷ 该渠道{shareBaseLabel}（渠道样本：
                {heatDenominatorNote}
                ）；热力图固定展示四个渠道，不受左侧渠道筛选影响。
              </p>
            </section>
          </div>

          <div className={localStyles.chartRowThree}>
            <section className={styles.chartBox} aria-labelledby="campus-source-dist">
              <div className={styles.chartHead}>
                <h3 id="campus-source-dist">
                  <span aria-hidden="true">03</span>招聘渠道构成
                </h3>
                <p>{recruitment === 'all' ? '全部招聘类型' : recruitment} · 条</p>
              </div>
              <LiveChart
                input={sourceChart}
                theme={chartTheme}
                label={`当前招聘类型下各招聘渠道的岗位数量`}
                height={240}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="campus-skill-section">
              <div className={styles.chartHead}>
                <h3 id="campus-skill-section">
                  <span aria-hidden="true">04</span>技能命中段落
                </h3>
                <p>
                  {scopeLabel} · Top {SECTION_SKILLS} 技能 · 条
                </p>
              </div>
              <LiveChart
                input={sectionChart}
                theme={chartTheme}
                label={`当前筛选下前 ${SECTION_SKILLS} 项技能分别出现在任职要求段、仅职责段或段落未识别的岗位数`}
                height={240}
                translateInput={false}
              />
            </section>

            <section className={styles.chartBox} aria-labelledby="campus-recruitment">
              <div className={styles.chartHead}>
                <h3 id="campus-recruitment">
                  <span aria-hidden="true">05</span>招聘类型构成
                </h3>
                <p>{scopeLabel} · 岗位占比</p>
              </div>
              <LiveChart
                input={recruitmentChart}
                theme={chartTheme}
                label={`${scopeLabel}按招聘类型划分的岗位占比`}
                height={240}
                translateInput={false}
              />
              <p className={localStyles.inlineNote}>
                {slice.recruitment_type_dist
                  .map((row) => `${row.label} ${number(row.count)} 条（${percent(row.share)}）`)
                  .join(' · ')}
              </p>
            </section>
          </div>

          <aside className={styles.readingNote}>
            <strong>
              {source === 'all' && recruitment === 'all' ? '全样本的发现' : '当前筛选的发现'}
            </strong>
            <p>{summaryText}</p>
          </aside>

          <section className={styles.tableBox} aria-labelledby="campus-detail">
            <header className={styles.tableTitle}>
              <h3 id="campus-detail">技能需求明细</h3>
              <p className={styles.muted}>
                {scopeLabel} · 占全部岗位 / 占命中岗位 · 仅统计聚合结果
              </p>
            </header>
            <div
              className={styles.tableScroll}
              role="region"
              aria-label="技能需求明细表"
              tabIndex={0}
            >
              <table className={localStyles.detailTable} aria-labelledby="campus-detail">
                <thead>
                  <tr>
                    <th scope="col">技能</th>
                    <th scope="col">岗位数</th>
                    <th scope="col">占全部岗位</th>
                    <th scope="col">占命中岗位</th>
                    <th scope="col">任职要求段命中</th>
                    <th scope="col">仅职责段命中</th>
                    <th scope="col">段落未识别</th>
                  </tr>
                </thead>
                <tbody>
                  {slice.skills.slice(0, 15).map((row) => (
                    <tr key={row.skill_id}>
                      <th scope="row">{row.name}</th>
                      <td>{number(row.job_count)}</td>
                      <td>{percent(row.share_all)}</td>
                      <td>{percent(row.share_matched)}</td>
                      <td>{number(row.requirement_job_count)}</td>
                      <td>{number(row.duty_only_job_count)}</td>
                      <td>{number(row.section_unknown_job_count)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <details className={styles.disclosure}>
            <summary>数据与指标口径</summary>
            <p>
              数据来自国聘、腾讯校园招聘、网易校园招聘、字节跳动校园招聘四个公开接口，采集日期
              2026-12-17，清洗后 {number(aggregate.meta.sample_size)}{' '}
              条校招/实习岗位，去重后按渠道、招聘类型和技能聚合。 技能由{' '}
              {aggregate.meta.skill_dictionary_size} 组关键词规则匹配，英文/数字关键词带词边界；
              “任职要求段命中”指技能关键词出现在任职要求/岗位要求等章节，“仅职责段命中”指只出现在岗位职责等章节；
              无法识别章节标题的岗位记为“段落未识别”。 学历与经验字段只使用来源接口直接声明的值，
              不做正文推断或按招聘类型回填；由于来源字段大量为空（学历“未明确”
              {percent(educationUnknownShare)}、经验“未明确”
              {percent(experienceUnknownShare)}），不能代表岗位最低门槛，因此未作为独立图表展示。
              网易接口的校园/实习为同一类目，招聘类型标为“校招/实习（未区分）”。
              本作品只使用聚合统计， 不包含原始
              JD、投递链接或联系方式；来源平台未明确授予再分发许可，聚合数据仅用于学习、研究与可视化展示。
            </p>
          </details>

          <details className={styles.disclosure}>
            <summary>样本覆盖与局限</summary>
            <p>
              样本不是全市场随机样本：四个渠道中字节跳动占比最高（
              {percent(aggregate.source_dist[0]?.share ?? 0)}），
              其余渠道为腾讯、网易、国聘；技能为关键词规则匹配，存在误匹配和漏匹配；
              关键词词典是作者整理，不是官方职业标准；快照为采集当日状态，岗位可能已下线或变更。
              所有比例的分母均在图表标题、轴标题或图旁注明。
            </p>
          </details>

          <footer className={styles.footer}>
            <span>GPT-Vis Gallery · 校招岗位技能需求画像</span>
            <span>
              聚合数据 · {aggregate.meta.source_count} 个公开招聘接口 ·{' '}
              {aggregate.meta.collected_at.slice(0, 10)}
            </span>
          </footer>
        </div>
      </div>
    </article>
  );
}
