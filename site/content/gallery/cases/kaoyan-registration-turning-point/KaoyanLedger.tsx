'use client';

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import {
  byYear,
  changeData,
  indexData,
  ratioData,
  ratioDecline,
  rows,
  scenarioBase,
  scenarioRatioAt,
  trendData,
  yearNotes,
} from './data';
import s from './kaoyan.module.css';
import { ledgerChartTheme, ledgerPalette } from './theme';

const chapters = [
  { id: 'kaoyan-trend', no: '01', label: '报名曲线' },
  { id: 'kaoyan-change', no: '02', label: '年度涨跌' },
  { id: 'kaoyan-ratio', no: '03', label: '名额与报录比' },
  { id: 'kaoyan-scenario', no: '04', label: '情景推演' },
  { id: 'kaoyan-method', no: '05', label: '口径与数据表' },
];

const KEY_YEAR_ORDER = [2017, 2022, 2023, 2026] as const;
const KEY_YEARS: Record<number, { tone: 'teal' | 'red' | 'gold'; short: string; label: string }> = {
  2017: { tone: 'teal', short: '报录比低点', label: '报录比低点 2.78 人 / 名额' },
  2022: { tone: 'red', short: '增量峰值', label: '年度增量峰值 +80 万、报录比峰值 4.14' },
  2023: { tone: 'gold', short: '报名峰值', label: '报名人数峰值 474 万' },
  2026: { tone: 'red', short: '报名低点', label: '报名人数低点 343 万' },
};

const GAUGE_MIN = 2;
const GAUGE_MAX = 4.3;
const GAUGE_MARKS = [
  { year: '2017', value: 2.78, end: false },
  { year: '2025', value: 3.14, end: false },
  { year: '2022', value: 4.14, end: true },
];

type ChartKind = 'trend' | 'change' | 'ratio' | 'index';

/**
 * 图内点击优先读取 G2 当前悬停 / 轻触时显示的 tooltip 年份：它就是 G2 对当前指针命中的
 * 数据点，与用户看到的提示同源，不受容器宽度、字体或浏览器边距差异影响。
 * 仅当 tooltip DOM 不可用时，才按实测几何回退：折线图按点位置取最近年份，
 * 柱状图按类目带中心取年份。
 */
const CHART_PLOTS: Record<
  ChartKind,
  {
    scale: 'point' | 'band';
    startYear: number;
    count: number;
    left: (width: number) => number;
    right: (width: number) => number;
  }
> = {
  trend: {
    scale: 'point',
    startYear: 2015,
    count: 13,
    left: () => 70,
    right: (width) => width - 16,
  },
  change: {
    scale: 'band',
    startYear: 2016,
    count: 12,
    left: (width) => 70.5 + 0.014 * width,
    right: (width) => width - (17.2 + 0.0133 * width),
  },
  ratio: {
    scale: 'band',
    startYear: 2015,
    count: 11,
    left: (width) => 56 + 0.0161 * width,
    right: (width) => width - (15 + 0.0161 * width),
  },
  index: {
    scale: 'point',
    startYear: 2015,
    count: 11,
    left: () => 70,
    right: (width) => width - 16,
  },
};

/**
 * 读取当前图表内可见的 G2 tooltip 年份（与悬停提示同一份 DOM 文本）。
 * 同一容器里可能残留隐藏的旧 tooltip，因此只接受真正可见且在图表年份范围内的那一个。
 */
function visibleTooltipYear(root: HTMLElement, minYear: number, maxYear: number) {
  for (const tooltip of root.querySelectorAll<HTMLElement>('.g2-tooltip')) {
    const style = window.getComputedStyle(tooltip);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
      continue;
    }
    const rect = tooltip.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const match = (tooltip.textContent ?? '').match(/20\d{2}/);
    if (!match) continue;
    const year = Number(match[0]);
    if (year >= minYear && year <= maxYear) return year;
  }
  return null;
}

const signed = (value: number) => {
  const abs = Math.abs(value);
  const body = Number.isInteger(abs) ? String(abs) : abs.toFixed(1);
  return `${value > 0 ? '+' : value < 0 ? '−' : ''}${body}`;
};

const signedPercent = (value: number) =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)}%`;

const signedWholePercent = (value: number) =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value)}%`;

const formatWan = (value: number, digits = 1) => {
  const fixed = value.toFixed(digits);
  return fixed.includes('.') ? fixed.replace(/\.?0+$/, '') : fixed;
};

const clampPercent = (value: number) =>
  Math.min(100, Math.max(0, ((value - GAUGE_MIN) / (GAUGE_MAX - GAUGE_MIN)) * 100));

const selectedPoint = (data: Record<string, unknown>) => ({
  type: 'point',
  data,
  label: '',
  pulse: false,
  style: { fill: ledgerPalette.red, stroke: ledgerPalette.surface, size: 7 },
});

const trendAnnotations = (selectedYear: number, selectedValue: number) => [
  { type: 'maxY', label: '峰值 474 万（2023）' },
  selectedPoint({ time: selectedYear, value: selectedValue }),
];

const changeAnnotations = (selectedYear: number, selectedChange: number) => {
  const annotations: Record<string, unknown>[] = [
    {
      type: 'thresholdHighlight',
      threshold: 0,
      direction: 'below',
      label: '',
      style: { fill: ledgerPalette.red },
    },
    {
      type: 'point',
      data: { category: '2022', value: 80 },
      label: '2022 年：+80 万',
      pulse: false,
      style: { fill: ledgerPalette.accent, stroke: ledgerPalette.surface },
    },
    {
      type: 'point',
      data: { category: '2025', value: -50 },
      label: '2025 年：−50 万',
      pulse: false,
      style: { fill: ledgerPalette.red, stroke: ledgerPalette.surface },
    },
    {
      type: 'point',
      data: { category: '2027', value: 4 },
      label: '2027 年：+4 万',
      pulse: false,
      style: { fill: ledgerPalette.teal, stroke: ledgerPalette.surface },
    },
  ];
  if (selectedYear >= 2016) {
    annotations.push(selectedPoint({ category: String(selectedYear), value: selectedChange }));
  }
  return annotations;
};

const ratioAnnotations = (selectedYear: number, selectedRatio: number | null) => {
  const annotations: Record<string, unknown>[] = [
    { type: 'maxY', label: '2022 峰值：4.14 人 / 名额' },
    {
      type: 'point',
      data: { category: '2017', value: 2.78 },
      label: '2017：2.78',
      pulse: false,
      style: { fill: ledgerPalette.teal, stroke: ledgerPalette.surface },
    },
    {
      type: 'point',
      data: { category: '2025', value: 3.14 },
      label: '2025：3.14',
      pulse: false,
      style: { fill: ledgerPalette.teal, stroke: ledgerPalette.surface },
    },
  ];
  if (selectedRatio !== null) {
    annotations.push(selectedPoint({ category: String(selectedYear), value: selectedRatio }));
  }
  return annotations;
};

const indexAnnotations = (selectedYear: number) =>
  indexData
    .filter((point) => point.time === selectedYear)
    .map((point) => ({
      type: 'point',
      data: { time: point.time, value: point.value, group: point.group },
      label: '',
      pulse: false,
      style: {
        fill: point.group === '报名人数' ? ledgerPalette.accent : ledgerPalette.teal,
        stroke: ledgerPalette.surface,
        size: 6,
      },
    }));

function YearRail({
  selectedYear,
  onSelect,
}: {
  selectedYear: number;
  onSelect: (year: number) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const selectedIndex = rows.findIndex((row) => row.year === selectedYear);
  const active = byYear(selectedYear);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const chip = scroller?.querySelector<HTMLButtonElement>('[aria-current="true"]');
    if (!scroller || !chip) return;
    const target = chip.offsetLeft - (scroller.clientWidth - chip.clientWidth) / 2;
    scroller.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  }, [selectedYear]);

  const move = (delta: number) => {
    const next = rows[selectedIndex + delta];
    if (next) onSelect(next.year);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      onSelect(rows[0].year);
    } else if (event.key === 'End') {
      event.preventDefault();
      onSelect(rows[rows.length - 1].year);
    }
  };

  return (
    <div className={s.yearRail} role="group" aria-label="年份联动控制" onKeyDown={handleKeyDown}>
      <div className={s.railHead}>
        <span className={s.railLabel}>年份游标</span>
        <strong className={s.railCurrent}>
          {active.year}
          <small> 年</small>
        </strong>
        <span className={s.railFact}>
          {active.applicants} 万
          {active.change !== null ? ` · 较上年 ${signed(active.change)} 万` : ' · 起点'}
        </span>
      </div>
      <div className={s.railNav}>
        <button
          type="button"
          className={s.railArrow}
          onClick={() => move(-1)}
          disabled={selectedIndex <= 0}
          aria-label="上一年"
        >
          <span aria-hidden="true">‹</span>
        </button>
        <div className={s.railYears} ref={scrollerRef} aria-label="选择年份">
          {rows.map(({ year }) => {
            const mark = KEY_YEARS[year];
            return (
              <button
                key={year}
                type="button"
                className={s.railYear}
                data-mark={mark?.tone}
                aria-pressed={year === selectedYear}
                aria-current={year === selectedYear ? 'true' : undefined}
                aria-label={mark ? `${year} 年，${mark.label}` : `${year} 年`}
                title={mark ? `${year} 年：${mark.label}` : undefined}
                onClick={() => onSelect(year)}
              >
                {year}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className={s.railArrow}
          onClick={() => move(1)}
          disabled={selectedIndex >= rows.length - 1}
          aria-label="下一年"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  );
}

export default function KaoyanLedger() {
  const [selectedYear, setSelectedYear] = useState(2023);
  const [appGrowth, setAppGrowth] = useState(0);
  const [admGrowth, setAdmGrowth] = useState(0);
  const active = byYear(selectedYear);
  const note = yearNotes[selectedYear] ?? '';
  const totalDecline = ratioDecline.total.toFixed(2);
  const applicantDrop = ratioDecline.applicantDrop.toFixed(2);
  const admissionsLift = ratioDecline.admissionsLift.toFixed(2);
  const indexApplicants = indexData.find(
    (point) => point.time === selectedYear && point.group === '报名人数',
  )?.value;
  const indexAdmissions = indexData.find(
    (point) => point.time === selectedYear && point.group === '硕士招生',
  )?.value;
  const scenarioApplicants = scenarioBase.applicantBase * (1 + appGrowth / 100);
  const scenarioAdmissions = scenarioBase.admissionsBase * (1 + admGrowth / 100);
  const scenarioRatio = scenarioRatioAt(appGrowth, admGrowth);
  const scenarioDelta = scenarioRatio - scenarioBase.referenceRatio;
  const scenarioPercent = clampPercent(scenarioRatio);
  const appFactor = (1 + appGrowth / 100).toFixed(2);
  const admFactor = (1 + admGrowth / 100).toFixed(2);

  const handleChartClick = (kind: ChartKind, event: ReactMouseEvent<HTMLDivElement>) => {
    const plot = CHART_PLOTS[kind];
    const lastYear = plot.startYear + plot.count - 1;
    // 1) 优先读 hover / tap 时 G2 自己选中的数据点年份，保证「提示哪年、点下去就是哪年」
    const hoveredYear = visibleTooltipYear(event.currentTarget, plot.startYear, lastYear);
    if (hoveredYear !== null) {
      setSelectedYear(hoveredYear);
      return;
    }
    // 2) 没有 tooltip 时（例如程序化点击）才按实测几何回退
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const left = plot.left(rect.width);
    const right = plot.right(rect.width);
    if (x < left || x > right) return;
    const position = (x - left) / (right - left);
    const index =
      plot.scale === 'band'
        ? Math.min(plot.count - 1, Math.floor(position * plot.count))
        : Math.min(plot.count - 1, Math.max(0, Math.round(position * (plot.count - 1))));
    setSelectedYear(plot.startYear + index);
  };

  const downloadCsv = () => {
    const header =
      '年份,报名人数（万人）,较上年（万人）,同比（%）,硕士招生（万人）,报名÷名额（人/名额）';
    const lines = rows.map((row) =>
      [
        row.year,
        row.applicants,
        row.change ?? '',
        row.yoy ?? '',
        row.admissions ?? '',
        row.ratio === null ? '' : row.ratio.toFixed(2),
      ].join(','),
    );
    const blob = new Blob([`\uFEFF${[header, ...lines].join('\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kaoyan-registration-2015-2027.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <article className={s.page}>
      <header className={s.masthead}>
        <div className={s.issueLine}>
          <span>自习室手账 · 第 01 页</span>
          <span>教育部公开数据 · 2015—2027</span>
        </div>
        <div className={s.hero}>
          <div>
            <p className={s.tag}>数据作品 · 考研报名十三年</p>
            <h2 className={s.heroTitle}>
              474 万之后，
              <br />
              三年少了 <em>131 万</em>
            </h2>
            <p className={s.lead}>
              2027 年全国硕士研究生招生考试报名人数为 347 万，比 2026 年的 343 万多 4
              万，连降三年后第一次回升。把 2015 年以来的数字排在一起：先用八年从 164.9 万涨到 474
              万，再用三年跌掉 131 万。考研报名这条过山车，拐点落在哪里？
            </p>
          </div>
          <aside className={s.stickyNote} aria-label="2027 年报名人数摘要">
            <span className={s.tape} aria-hidden="true" />
            <span className={s.noteLabel}>2027 年报名人数</span>
            <strong>
              347<small> 万</small>
            </strong>
            <span className={s.noteDelta}>较 2026 年 +4 万 · +1.2%</span>
            <span className={s.noteFoot}>连降三年后首次回升</span>
          </aside>
        </div>
      </header>

      <div className={s.top}>
        <nav className={s.toc} aria-label="章节导航">
          {chapters.map(({ id, no, label }) => (
            <a key={id} href={`#${id}`}>
              <span>{no}</span>
              {label}
            </a>
          ))}
        </nav>

        <dl className={s.metrics}>
          <div className={s.metric}>
            <dt>2023 年峰值</dt>
            <dd>
              474<small> 万</small>
            </dd>
            <span className={s.metricNote}>较 2015 年 +187.4%</span>
          </div>
          <div className={`${s.metric} ${s.metricRed}`}>
            <dt>2023 → 2026</dt>
            <dd>
              −131<small> 万</small>
            </dd>
            <span className={s.metricNote}>三年 −27.6%</span>
          </div>
          <div className={`${s.metric} ${s.metricTeal}`}>
            <dt>2026 → 2027</dt>
            <dd>
              +4<small> 万</small>
            </dd>
            <span className={s.metricNote}>止跌回升 +1.2%</span>
          </div>
          <div className={s.metric}>
            <dt>2022 年报名 ÷ 名额</dt>
            <dd>
              4.14<small> 人 / 名额</small>
            </dd>
            <span className={s.metricNote}>2025 年回落至 3.14</span>
          </div>
        </dl>
      </div>

      <div className={s.body}>
        <div className={s.linkedChapters}>
          <YearRail selectedYear={selectedYear} onSelect={setSelectedYear} />

          <section className={s.section} id="kaoyan-trend" aria-labelledby="kaoyan-trend-title">
            <p className={s.eyebrow}>01 / 报名曲线</p>
            <h3 className={s.chapterTitle} id="kaoyan-trend-title">
              连涨到 474 万，再三年跌去 131 万
            </h3>
            <p className={s.chapterLead}>
              2015 年 164.9 万，2023 年 474 万：八年间报名人数增加 309.1 万，涨幅 187.4%，其中
              2016—2023 年连续八年上涨。转折出现在 2023 年之后——2024 年减少 36 万，2025 年再少 50
              万，2026 年继续少 45 万；2027 年报名 347 万，比 2026 年多 4
              万，是三年连降后的首次回升。
            </p>

            <figure className={s.chartCard}>
              <figcaption className={s.chartHead}>
                <h4>全国考研报名人数，2015—2027</h4>
                <p>
                  单位：万人 ·{' '}
                  <span className={s.selBadge}>
                    选中 {selectedYear} 年：{active.applicants} 万
                  </span>
                </p>
              </figcaption>
              <div
                className={s.chartHit}
                data-chart-click="trend"
                title="点击折线上的点，直接切换年份"
                onClick={(event) => handleChartClick('trend', event)}
              >
                <LiveChart
                  input={{
                    type: 'line',
                    data: trendData,
                    axisXTitle: '年份',
                    axisYTitle: '报名人数（万人）',
                    annotations: trendAnnotations(selectedYear, active.applicants),
                  }}
                  theme={ledgerChartTheme}
                  height={318}
                  label={`2015 至 2027 年全国考研报名人数折线图：从 164.9 万涨到 2023 年峰值 474 万，再跌到 2026 年 343 万，2027 年回升到 347 万；当前选中 ${selectedYear} 年`}
                  translateInput={false}
                />
              </div>
              <div className={s.pickerWrap}>
                <p className={s.pickerLabel}>
                  <span>这一年的账本</span>
                  <span>点上方年份、图上的点 / 柱条，或用 ← → 键切换</span>
                </p>
                <div className={s.keyJumps} role="group" aria-label="重点年份快捷跳转">
                  <span className={s.keyJumpsLabel}>重点年份</span>
                  {KEY_YEAR_ORDER.map((year) => {
                    const mark = KEY_YEARS[year];
                    return (
                      <button
                        key={year}
                        type="button"
                        className={s.keyJump}
                        data-tone={mark.tone}
                        aria-pressed={selectedYear === year}
                        onClick={() => setSelectedYear(year)}
                      >
                        <b>{year}</b>
                        {mark.short}
                      </button>
                    );
                  })}
                </div>
                <div className={s.yearCard} aria-live="polite">
                  <div className={s.yearCardMain}>
                    <span className={s.yearCardYear}>{active.year} 年报名</span>
                    <strong>
                      {active.applicants}
                      <small> 万人</small>
                    </strong>
                  </div>
                  <dl className={s.yearFacts}>
                    <div>
                      <dt>较上年</dt>
                      <dd>
                        {active.change === null
                          ? '2015 年为起点'
                          : `${signed(active.change)} 万 · ${signedPercent(active.yoy as number)}`}
                      </dd>
                    </div>
                    <div>
                      <dt>硕士招生</dt>
                      <dd>{active.admissions ? `${active.admissions} 万人` : '尚未公布'}</dd>
                    </div>
                    <div>
                      <dt>报名 ÷ 名额</dt>
                      <dd>{active.ratio ? `${active.ratio} 人 / 名额` : '尚未公布'}</dd>
                    </div>
                  </dl>
                  <p className={s.yearNote}>
                    <span>本年看点</span>
                    {note}
                  </p>
                </div>
              </div>
            </figure>
          </section>

          <section className={s.section} id="kaoyan-change" aria-labelledby="kaoyan-change-title">
            <p className={s.eyebrow}>02 / 年度涨跌</p>
            <h3 className={s.chapterTitle} id="kaoyan-change-title">
              2022 年一年涨 80 万，2025 年一年少 50 万
            </h3>
            <p className={s.chapterLead}>
              把每年和上一年的报名人数相减，拐点前后的节奏完全不同：2016—2023 年连续八年净增，其中
              2022 年一年增加 80 万，是 2016—2027 年最大的年度增量；2024—2026 年连续三年净减，2025
              年减少 50 万最多；2027 年转为 +4 万。
            </p>

            <figure className={s.chartCard}>
              <figcaption className={s.chartHead}>
                <h4>报名人数较上一年增减，2016—2027</h4>
                <p>
                  单位：万人 · 红柱减少、蓝柱增加 ·{' '}
                  {active.change === null ? (
                    <span className={`${s.selBadge} ${s.selBadgeMuted}`}>
                      2015 年为起点，无年度对比
                    </span>
                  ) : (
                    <span className={s.selBadge}>
                      选中 {selectedYear} 年：{signed(active.change)} 万
                    </span>
                  )}
                </p>
              </figcaption>
              <div
                className={s.chartHit}
                data-chart-click="change"
                title="点击柱条，直接切换年份"
                onClick={(event) => handleChartClick('change', event)}
              >
                <LiveChart
                  input={{
                    type: 'column',
                    data: changeData,
                    label: false,
                    axisXTitle: '年份',
                    axisYTitle: '较上年增减（万人）',
                    annotations: changeAnnotations(selectedYear, active.change ?? 0),
                  }}
                  theme={ledgerChartTheme}
                  height={292}
                  label={`2016 至 2027 年考研报名人数年度增减柱状图：2022 年增加 80 万最多，2024 至 2026 年连续减少共 131 万，2025 年减少 50 万最多，2027 年回升 4 万；当前选中 ${selectedYear} 年${
                    active.change === null
                      ? '（2015 年为起点，无上一年对比）'
                      : `，较上年 ${signed(active.change)} 万人`
                  }`}
                  translateInput={false}
                />
              </div>
            </figure>

            <p className={s.note}>
              <b>三年回吐了四成涨幅。</b>
              2024—2026 年合计减少 131 万，相当于 2015—2023 年累计增量 309.1 万的 42.4%；单看 2025
              年的 −50 万，也比 2017 年 +24 万的两倍还多。
            </p>
          </section>

          <section className={s.section} id="kaoyan-ratio" aria-labelledby="kaoyan-ratio-title">
            <p className={s.eyebrow}>03 / 名额与报录比</p>
            <h3 className={s.chapterTitle} id="kaoyan-ratio-title">
              报名降了、名额涨了：每个名额 4.14 → 3.14 人
            </h3>
            <p className={s.chapterLead}>
              只看报名人数还不够：2026、2027 年的硕士招生人数尚未公布，但 2015—2025
              年的《全国教育事业发展统计公报》显示，全国硕士招生从 57.06 万一路增至 123.68
              万，十年增长 116.8%。把当年报名人数除以当年硕士招生人数：2017 年低点 2.78 人，2022
              年冲到 4.14 人，2025 年回落到 3.14 人；这 1.00 人的降幅里，约 0.59 人来自报名减少、约
              0.41 人来自硕士扩招。
            </p>

            <figure className={s.chartCard}>
              <figcaption className={s.chartHead}>
                <h4>每个硕士招生名额对应的报名人数，2015—2025</h4>
                <p>
                  单位：人 / 名额 ·{' '}
                  {active.ratio === null ? (
                    <span className={`${s.selBadge} ${s.selBadgeMuted}`}>
                      {selectedYear} 年硕士招生尚未公布
                    </span>
                  ) : (
                    <span className={s.selBadge}>
                      选中 {selectedYear} 年：{active.ratio.toFixed(2)} 人 / 名额
                    </span>
                  )}
                </p>
              </figcaption>
              <div
                className={s.chartHit}
                data-chart-click="ratio"
                title="点击柱条，直接切换年份"
                onClick={(event) => handleChartClick('ratio', event)}
              >
                <LiveChart
                  input={{
                    type: 'column',
                    data: ratioData,
                    label: false,
                    axisXTitle: '年份',
                    axisYTitle: '人 / 名额',
                    annotations: ratioAnnotations(selectedYear, active.ratio),
                  }}
                  theme={ledgerChartTheme}
                  height={292}
                  label={`2015 至 2025 年每个硕士招生名额对应的报名人数：2017 年低点 2.78，2022 年峰值 4.14，2025 年回落到 3.14；当前选中 ${selectedYear} 年${
                    active.ratio === null
                      ? '，该年硕士招生人数尚未公布'
                      : `，每个名额对应 ${active.ratio} 人`
                  }`}
                  translateInput={false}
                />
              </div>
            </figure>

            <div className={s.statsStrip}>
              <div>
                <span>硕士招生人数 · 2015 → 2025</span>
                <strong>57.06 → 123.68 万</strong>
                <small>+66.62 万（+116.8%）</small>
              </div>
              <div>
                <span>每个名额对应的报名人数 · 2022 → 2025</span>
                <strong>4.14 → 3.14 人</strong>
                <small>−1.00 人（−24.2%）</small>
              </div>
            </div>

            <section className={s.decompose} aria-labelledby="kaoyan-decompose-title">
              <div className={s.decomposeHead}>
                <h4 id="kaoyan-decompose-title">
                  2022 → 2025：每名额少 {totalDecline} 人，靠什么？
                </h4>
                <p>报名人数 ÷ 硕士招生人数 · Shapley 分解</p>
              </div>
              <div
                className={s.decomposeBar}
                role="img"
                aria-label={`2022 到 2025 年每个名额对应的报名人数下降 ${totalDecline} 人：约 ${applicantDrop} 人来自报名减少，占 ${ratioDecline.applicantShare}%；约 ${admissionsLift} 人来自硕士扩招，占 ${ratioDecline.admissionsShare}%`}
              >
                <span
                  className={s.decompApplicant}
                  style={{ width: `${ratioDecline.applicantShare}%` }}
                >
                  <b>−{applicantDrop} 人</b>
                  <small>报名减少 · {ratioDecline.applicantShare}%</small>
                </span>
                <span
                  className={s.decompAdmissions}
                  style={{ width: `${ratioDecline.admissionsShare}%` }}
                >
                  <b>−{admissionsLift} 人</b>
                  <small>硕士扩招 · {ratioDecline.admissionsShare}%</small>
                </span>
              </div>
              <div className={s.decompFoot}>
                <span>
                  报录比 {ratioDecline.fromRatio} → {ratioDecline.toRatio} 人 / 名额（−
                  {totalDecline}）
                </span>
                <span>报名 457 → 388 万 · 招生 110.35 → 123.68 万</span>
              </div>
              <p className={s.decompNote}>
                把「报名减少」和「硕士扩招」分别单独作用的效果取平均（Shapley
                分解），两项相加约等于总降幅 −{totalDecline} 人。
              </p>
            </section>

            <p className={s.caveat}>
              <strong>口径提醒：</strong>
              「报名 ÷
              名额」不是个人上岸率。分母「硕士招生」含推免、专项计划等（按教育部公报「招收硕士生」口径，不含博士），分子是报名人数、含弃考者；2026、2027
              年硕士招生人数尚未公布，因此比值只画到 2025 年，不做外推。
            </p>

            <div className={s.compareBlock}>
              <p className={s.compareLead}>
                <b>换个角度再看十年：报名像过山车，招生是慢坡。</b>把 2015 年都设为
                100，硕士招生指数连续十年上升、2025 年达到 217；报名指数 2023 年冲到 287，2025
                年回落到 235。两条线在 2023 年之后重新靠近，正是「报名降、名额涨」的另一面。
              </p>
              <figure className={s.chartCard}>
                <figcaption className={s.chartHead}>
                  <h4>报名人数与硕士招生人数指数，2015—2025</h4>
                  <p>
                    2015 = 100 ·{' '}
                    {indexApplicants === undefined || indexAdmissions === undefined ? (
                      <span className={`${s.selBadge} ${s.selBadgeMuted}`}>
                        {selectedYear} 年未纳入（仅 2015—2025）
                      </span>
                    ) : (
                      <span className={s.selBadge}>
                        选中 {selectedYear} 年：报名 {indexApplicants} / 招生 {indexAdmissions}
                      </span>
                    )}
                  </p>
                </figcaption>
                <div
                  className={s.chartHit}
                  data-chart-click="index"
                  title="点击折线上的点，直接切换年份"
                  onClick={(event) => handleChartClick('index', event)}
                >
                  <LiveChart
                    input={{
                      type: 'line',
                      data: indexData,
                      legend: true,
                      axisXTitle: '年份',
                      axisYTitle: '指数（2015 = 100）',
                      annotations: indexAnnotations(selectedYear),
                    }}
                    theme={ledgerChartTheme}
                    height={300}
                    label={`2015 至 2025 年报名人数与硕士招生人数指数折线图，均以 2015 年为 100：报名指数 2023 年最高 287.4，2025 年回落到 235.3；硕士招生指数逐年上升，2025 年约 217；当前选中 ${selectedYear} 年${
                      indexApplicants === undefined || indexAdmissions === undefined
                        ? '，该年未纳入指数图'
                        : `，报名指数 ${indexApplicants}，招生指数 ${indexAdmissions}`
                    }`}
                    translateInput={false}
                  />
                </div>
              </figure>
            </div>
          </section>
        </div>

        <section className={s.section} id="kaoyan-scenario" aria-labelledby="kaoyan-scenario-title">
          <p className={s.eyebrow}>04 / 情景推演</p>
          <h3 className={s.chapterTitle} id="kaoyan-scenario-title">
            如果 2028 年……每个名额会对应多少人？
          </h3>
          <p className={s.chapterLead}>
            不猜“明年会怎样”，只算一笔“如果怎样”的账：拖动两个滑杆，改变 2028
            年的报名与招生假设，看看每个硕士名额对应的报名人数会落在哪里。
          </p>

          <section className={s.scenarioCard} aria-label="2028 年情景演算">
            <div className={s.scenarioGrid}>
              <div className={s.scenarioControls}>
                <div className={s.sliderGroup}>
                  <div className={s.sliderHead}>
                    <label htmlFor="kaoyan-app-growth">
                      报名变化 <small>2027 → 2028</small>
                    </label>
                    <output htmlFor="kaoyan-app-growth">{signedWholePercent(appGrowth)}</output>
                  </div>
                  <input
                    id="kaoyan-app-growth"
                    className={s.slider}
                    type="range"
                    min={-15}
                    max={10}
                    step={1}
                    value={appGrowth}
                    onChange={(event) => setAppGrowth(Number(event.target.value))}
                    aria-describedby="kaoyan-app-read"
                  />
                  <div className={s.sliderScale} aria-hidden="true">
                    <span>−15%</span>
                    <span>0</span>
                    <span>+10%</span>
                  </div>
                  <p className={s.sliderRead} id="kaoyan-app-read">
                    按 2027 年 347 万出发：假设 2028 年报名{' '}
                    <b>{formatWan(scenarioApplicants)} 万</b>
                  </p>
                </div>

                <div className={s.sliderGroup}>
                  <div className={s.sliderHead}>
                    <label htmlFor="kaoyan-adm-growth">
                      招生变化 <small>2025 → 2028（累计）</small>
                    </label>
                    <output htmlFor="kaoyan-adm-growth">{signedWholePercent(admGrowth)}</output>
                  </div>
                  <input
                    id="kaoyan-adm-growth"
                    className={s.slider}
                    type="range"
                    min={-5}
                    max={15}
                    step={1}
                    value={admGrowth}
                    onChange={(event) => setAdmGrowth(Number(event.target.value))}
                    aria-describedby="kaoyan-adm-read"
                  />
                  <div className={s.sliderScale} aria-hidden="true">
                    <span>−5%</span>
                    <span>0</span>
                    <span>+15%</span>
                  </div>
                  <p className={s.sliderRead} id="kaoyan-adm-read">
                    按 2025 年 123.68 万出发：假设 2028 年招生{' '}
                    <b>{formatWan(scenarioAdmissions, 2)} 万</b>
                  </p>
                </div>
              </div>

              <div
                className={`${s.scenarioResult} ${
                  scenarioDelta >= 0 ? s.scenarioHot : s.scenarioCool
                }`}
                role="status"
                aria-live="polite"
              >
                <span className={s.scenarioKicker}>2028 年情景比值</span>
                <strong>
                  {scenarioRatio.toFixed(2)}
                  <small> 人 / 名额</small>
                </strong>
                <p className={s.scenarioDelta}>
                  {Math.abs(scenarioDelta) < 0.005
                    ? '与 2025 年的 3.14 持平'
                    : `比 2025 年（3.14）${scenarioDelta > 0 ? '高' : '低'} ${Math.abs(
                        scenarioDelta,
                      ).toFixed(2)}`}
                </p>
                <p className={s.scenarioFormula}>
                  347 万 × {appFactor} ÷（123.68 万 × {admFactor}）
                </p>
              </div>
            </div>

            <div className={s.gaugeBox}>
              <div
                className={s.gaugeTrack}
                role="img"
                aria-label={`情景刻度：2017 年低点 2.78，2025 年 3.14，2022 年峰值 4.14；当前情景 ${scenarioRatio.toFixed(
                  2,
                )}`}
              >
                <span className={s.gaugeRange} style={{ width: `${scenarioPercent}%` }} />
                <span className={s.gaugePin} style={{ left: `${scenarioPercent}%` }} />
              </div>
              <div className={s.gaugeMarks} aria-hidden="true">
                {GAUGE_MARKS.map((mark) => (
                  <span
                    key={mark.year}
                    className={s.gaugeMark}
                    data-end={mark.end ? 'true' : undefined}
                    style={{
                      left: `${((mark.value - GAUGE_MIN) / (GAUGE_MAX - GAUGE_MIN)) * 100}%`,
                    }}
                  >
                    <b>{mark.year}</b>
                    <i>{mark.value.toFixed(2)}</i>
                  </span>
                ))}
              </div>
            </div>

            <div className={s.scenarioFoot}>
              <p>
                <b>怎么算：</b>情景比值 = 2028 年假设报名 ÷ 2028 年假设招生。报名以已公布的 2027 年
                347 万为基数，硕士招生以最新公布的 2025 年 123.68 万为基数。
              </p>
              <p>
                <b>口径提示：</b>2026、2027 年硕士招生尚未公布，因此招生滑杆是“2028 年较 2025
                年”的累计变化；两个滑杆分别相对各自最新已知值，并非同一基年，不能直接读成实际同比。
              </p>
              <p className={s.scenarioWarn}>
                这是情景演算，不是预测：只回答“如果这两个变化成立，比值会落在哪里”。
              </p>
            </div>
          </section>
        </section>

        <section className={s.section} id="kaoyan-method" aria-labelledby="kaoyan-method-title">
          <p className={s.eyebrow}>05 / 口径与数据表</p>
          <h3 className={s.chapterTitle} id="kaoyan-method-title">
            数据从哪来，怎么算的
          </h3>
          <p className={s.methodText}>
            <strong>报名人数：</strong>2015—2019
            年采用教育部公布、中国研究生招生信息网刊载的数据；2020—2027
            年采用教育部新闻发布会、研考安全工作会及《人民日报》客户端整理的历年数据，其中 2027 年
            347 万来自教育部 2026-11-13 的公告。<strong>硕士招生：</strong>
            教育部历年《全国教育事业发展统计公报》中的「招收硕士生」人数，2025 年为 123.68 万。
          </p>
          <p className={s.methodText}>
            <strong>计算方法：</strong>较上年 = 当年报名人数 − 上年报名人数；同比 = 较上年 ÷
            上年报名人数；报名 ÷ 名额 = 当年报名人数 ÷ 当年硕士招生人数（保留两位小数）；指数 =
            当年数值 ÷ 2015 年数值 × 100；报录比降幅按 Shapley
            分解，对「先变报名」和「先变招生」两种顺序的贡献取平均；情景演算 = 347 ×（1 +
            报名变化）÷ [123.68 ×（1 + 招生变化）]，只是假设推演。2026、2027
            年硕士招生尚未公布，表格与图表以「—」留空。数据整理时间：2026 年 12 月。
          </p>

          <details className={s.disclosure}>
            <summary>展开 13 年数据表（2015—2027）</summary>
            <div
              className={s.tableScroll}
              role="region"
              aria-label="2015—2027 年考研报名与硕士招生数据表"
              tabIndex={0}
            >
              <table className={s.dataTable}>
                <caption className={s.tableCaption}>
                  全国硕士研究生招生考试报名人数与硕士招生人数（单位：万人）
                </caption>
                <thead>
                  <tr>
                    <th scope="col">年份</th>
                    <th scope="col">报名人数</th>
                    <th scope="col">较上年</th>
                    <th scope="col">同比</th>
                    <th scope="col">硕士招生</th>
                    <th scope="col">报名 ÷ 名额</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.year}
                      className={[
                        row.year === 2023 ? s.peakRow : '',
                        row.year === 2026 ? s.lowRow : '',
                        row.year === selectedYear ? s.selectedRow : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <th scope="row">
                        <button
                          type="button"
                          className={s.yearJump}
                          aria-pressed={row.year === selectedYear}
                          onClick={() => setSelectedYear(row.year)}
                        >
                          {row.year}
                        </button>
                      </th>
                      <td>{row.applicants}</td>
                      <td>{row.change === null ? '—' : signed(row.change)}</td>
                      <td>{row.yoy === null ? '—' : signedPercent(row.yoy)}</td>
                      <td>{row.admissions ?? '—'}</td>
                      <td>{row.ratio === null ? '—' : row.ratio.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={s.tableHint}>
              黄色底为 2023 年峰值，淡红底为 2026
              年低点，左侧靛蓝线为当前选中年份（点击年份可切换）。2027 年的同比按 343 万计算，为
              +1.2%。表格数字均按原始数据计算后四舍五入展示。
            </p>
            <div className={s.tableTools}>
              <button type="button" className={s.csvButton} onClick={downloadCsv}>
                下载 CSV 数据
              </button>
              <span>UTF-8 编码 · 2015—2027 年 · 6 列</span>
            </div>
          </details>

          <footer className={s.footer}>
            <span>自习室手账 · 考研报名十三年</span>
            <span>数据：教育部公开统计 · 整理于 2026 年 12 月 · QingShuqs</span>
          </footer>
        </section>
      </div>
    </article>
  );
}
