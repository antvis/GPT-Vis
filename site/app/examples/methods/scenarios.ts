import type { GPTVisConfig } from '../../../../src';
import type { Locale } from '../../lib/i18n';
import { latencyHistogram } from '../examplesData/histogram';
import type { MethodId } from './catalog';
import * as samples from './observations';

const blue = '#225ba7',
  rose = '#b82b70',
  amber = '#a66000',
  gray = '#637286';
const palette = [blue, rose];
const day = (n: number) => `11/${String(n).padStart(2, '0')}`;
const coordinates = (rows: number[][]) => rows.map(([x, y]) => ({ x, y }));
const series = (groups: string[], rows: number[][], time: (i: number) => string | number) =>
  groups.flatMap((group, i) => rows[i].map((value, j) => ({ group, time: time(j), value })));
const bars = (names: string[], values: number[]) =>
  names.map((category, i) => ({ category, value: values[i] }));
const bridge = (axisYTitle: string, names: string[], values: number[]) => ({
  type: 'waterfall' as const,
  axisYTitle,
  data: [...bars(names.slice(0, -1), values), { category: names[names.length - 1], isTotal: true }],
});
const matrix = (
  rows: string[],
  columns: string[],
  values: (number | null)[][],
  labels?: string[][],
) => ({
  type: 'heatmap' as const,
  label: true,
  data: rows.flatMap((row, i) =>
    columns.map((column, j) => ({ row, column, value: values[i][j], label: labels?.[i][j] })),
  ),
});
const paired = (
  names: string[],
  groups: string[],
  values: number[][],
  axisXTitle: string,
  sizes: number[][],
  unit: '%' | 'pp',
) => ({
  type: 'scatter' as const,
  axisXTitle,
  label: true,
  data: names.flatMap((y, i) =>
    groups.map((group, j) => ({
      group,
      y,
      x: values[i][j],
      sample: sizes[i].join(' / '),
      label:
        unit === '%'
          ? `${values[i][j]}%`
          : j === 0
            ? ''
            : `${values[i][j] > 0 ? '+' : ''}${values[i][j]} pp`,
    })),
  ),
  annotations: [
    { type: 'dumbbell' as const },
    {
      type: 'sideColumns' as const,
      columns: [{ field: 'sample', title: `n: ${groups.join(' / ')}` }],
    },
    ...(unit === 'pp' ? [{ type: 'thresholdX' as const, threshold: 0, label: '' }] : []),
  ],
});
const table = (title: string, headers: string[], rows: (number | string)[][]) => ({
  type: 'table' as const,
  title,
  data: rows.map((row) => Object.fromEntries(headers.map((key, i) => [key, row[i]]))),
});
type Scenario = {
  question: string;
  finding: string;
  json: GPTVisConfig;
  evidence?: ReturnType<typeof table>;
};

// Prefer native GPT-Vis layers over the hidden bars and colored tables in older Skill examples.
export function scenarios(locale: Locale) {
  const t = (en: string, zh: string) => (locale === 'zh' ? zh : en);
  const [east, south, north, west] = [
    t('East', '华东'),
    t('South', '华南'),
    t('North', '华北'),
    t('West', '西部'),
  ];
  const regions = [east, south, north, west];
  const channels = [t('Online', '线上商城'), t('Partners', '合作渠道'), t('Stores', '直营门店')];
  const sales = t('Sales (CNY 10k)', '销售额（万元）'),
    change = t('Sales change (CNY 10k)', '销售额变动（万元）');
  const before = t('Baseline', '基准期'),
    after = t('Current', '对比期');
  const recent = t('Last 7 days', '最近 7 日均值'),
    prior = t('Prior 7 days', '此前 7 日均值');
  const cumulative = t('Cumulative share (%)', '累计销售额占比（%）');
  const overall = t('Overall', '整体');
  const indexNames = [overall, east, south, north];
  const shifts = [east, south, west, north];
  const pass = t('Yes', '达标'),
    fail = t('No', '未达标');
  const curve = [0];
  for (const share of samples.shares)
    curve.push(Number((curve[curve.length - 1] + share).toFixed(2)));
  const [actual, upper, mean, lower] = samples.orders;
  const target = t('Target Monday', '目标周一'),
    history = t('Prior Mondays', '历史周一');
  const observed = t('Actual orders', '实际订单'),
    baseline = t('Historical mean', '历史均值');
  const relative = [-16.9, 9.8, 9.8, -6.8];
  const cities = [
    t('Chengdu', '成都'),
    t('Hangzhou', '杭州'),
    t('Guangzhou', '广州'),
    t('Suzhou', '苏州'),
    t('Beijing', '北京'),
  ];
  const gaps = [
    [36, 8, 112],
    [34, 5, 110],
    [36, 5, 92],
    [36, 1.7, 19],
    [37, -2, 0],
  ];
  const media = [
    t('On-site', '站内推荐'),
    t('Brand search', '品牌搜索'),
    t('SMS', '短信召回'),
    t('Content', '内容合作'),
    t('Short video', '短视频'),
    t('Feed', '信息流'),
    t('Affiliates', '联盟广告'),
  ];
  const spending = [
    [4.2, 19.4],
    [5.8, 23.2],
    [2.2, 7.7],
    [3.4, 10.2],
    [8.6, 20.8],
    [7.4, 16.3],
    [5, 10.5],
  ];
  const cohorts = [
    t('East × App', '华东 × App'),
    t('North × Web', '华北 × 网页'),
    'App',
    t('Inactive', '沉默用户'),
  ];
  const differences = [
    [19.4, 24.3],
    [-16.1, -19.3],
    [8.7, 11.6],
    [-17.3, -17.3],
  ];
  const sizes = [
    [390, 290],
    [338, 252],
    [910, 725],
    [300, 213],
  ];
  const frequent = t('Frequent', '高频会员'),
    dormant = t('Dormant', '沉睡会员'),
    regular = t('Regular', '常规会员'),
    newUsers = t('New', '新注册');
  const renew = t('Renewal gap (pp)', '续订率差（百分点）');
  const metrics = [
    t('Order value', '客单价'),
    t('Items', '商品件数'),
    t('Unit price', '单件标价'),
    t('Discount', '折扣率'),
    t('Pages', '浏览页数'),
  ];
  const correlations = [
    [1, 0.7, 0.58, -0.16, 0.54],
    [0.7, 1, -0.06, 0, 0.79],
    [0.58, -0.06, 1, -0.02, -0.04],
    [-0.16, 0, -0.02, 1, 0],
    [0.54, 0.79, -0.04, 0, 1],
  ];
  const support = [
    [250, 250, 250, 236, 242],
    [250, 250, 250, 236, 242],
    [250, 250, 250, 236, 242],
    [236, 236, 236, 236, 228],
    [242, 242, 242, 228, 242],
  ];
  const discount = {
    axisXTitle: t('Discount (%)', '折扣率（%）'),
    axisYTitle: t('Units sold per day', '销量（件/日）'),
  };
  const intent = [overall, t('Low intent', '低意向'), t('High intent', '高意向')];
  const rates = [
    [74, 33.8],
    [20, 28],
    [80, 86],
  ];
  const intentSizes = [
    [1000, 1000],
    [100, 900],
    [900, 100],
  ];
  const segmentNames = [
    t('High potential', '高潜老客'),
    t('Lapsed', '沉睡高额'),
    t('Regular', '常规会员'),
    t('Deal seekers', '促销访客'),
    t('New buyers', '新付费'),
    t('Repeat', '轻度复购'),
    t('Core', '核心会员'),
  ];
  return {
    'significant-change': {
      question: t(
        'Which regions crossed both the absolute and relative change thresholds?',
        '哪些地区的销售额变动同时超过金额和比例门槛？',
      ),
      finding: t(
        'East fell by CNY 184,800 (16.9%). South and West also crossed both cutoffs: CNY 80,000 and 8% in absolute terms. North crossed neither.',
        '华东销售额下降 18.48 万元，降幅 16.9%。华南和西部的增长也同时达到 8 万元和 8% 两道门槛，华北两项均未达到。',
      ),
      json: {
        type: 'bar',
        axisYTitle: change,
        label: { format: '+.2f' },
        data: bars(shifts, [-18.48, 11.07, 10.91, -7.38]).map((d, i) => ({
          ...d,
          relative: `${relative[i] > 0 ? '+' : ''}${relative[i]}%`,
          status: i === 3 ? fail : pass,
          group:
            i === 0
              ? t('Decline', '下降达标')
              : i === 3
                ? t('Below cutoff', '未达标')
                : t('Increase', '上升达标'),
        })),
        style: { palette: [rose, blue, gray] },
        annotations: [
          { type: 'thresholdY', threshold: -8, label: '', style: { lineWidth: 1 } },
          { type: 'thresholdY', threshold: 8, label: '', style: { lineWidth: 1 } },
          {
            type: 'sideColumns',
            columns: [
              { field: 'relative', title: t('Change', '相对变化') },
              { field: 'status', title: t('Both met', '双门槛') },
            ],
          },
        ],
      },
      evidence: table(
        t('Cutoffs: CNY 80,000 and 8%', '双门槛：变动金额绝对值 ≥ 8 万元，变动幅度绝对值 ≥ 8%'),
        [t('Region', '地区'), t('Change (%)', '相对变化（%）'), t('Both met', '双门槛')],
        shifts.map((name, i) => [name, relative[i], i === 3 ? fail : pass]),
      ),
    },
    'sustained-trend': {
      question: t(
        'Did the increase in active users persist beyond daily fluctuations?',
        '剔除单日波动后，活跃人数是否持续上升？',
      ),
      finding: t(
        'The seven-day mean stayed above the preceding week for 15 days. On Nov 30 the two averages were 1,140.3 and 1,066.7.',
        '11 月 16 日起，最近 7 日均值连续 15 天高于此前 7 日均值。到 11 月 30 日，两者分别为 1,140.3 人和 1,066.7 人。',
      ),
      json: {
        type: 'line',
        axisYTitle: t('Active users', '活跃人数（人）'),
        data: series([t('Daily', '每日观测'), recent, prior], samples.activeUsers, (i) =>
          day(i + 1),
        ),
        style: {
          palette: ['#a7b3c5', blue, amber],
          series: { [prior]: { line: { type: 'dashed' } } },
        },
        annotations: [
          {
            type: 'rangeX',
            range: ['11/16', '11/30'],
            label: t('15 days above baseline', '持续上升 · 15 天'),
          },
          {
            type: 'point',
            data: { time: '11/19', group: recent },
            label: t('Day 4', '连续第 4 天'),
          },
        ],
      },
    },
    'trend-divergence': {
      question: t(
        'Which region moved against the overall order trend?',
        '把订单量统一到同一基期后，哪个地区与整体走势相反？',
      ),
      finding: t(
        'With Nov 1 set to 100, the overall index climbed to 129 while East fell to 75.2. South reached 192, nearly twice its initial level.',
        '以 11 月 1 日为 100，整体订单指数升至 129，华东却降至 75.2。华南升至 192，接近基期的两倍。',
      ),
      json: {
        type: 'line',
        axisYTitle: t('Orders (Nov 1 = 100)', '订单量指数（11/01 = 100）'),
        data: series(indexNames, samples.orderIndex, (i) => day(i + 1)),
        annotations: [
          { type: 'thresholdY', threshold: 100, label: t('Base 100', '基期 100') },
          ...indexNames.map((group, i) => ({
            type: 'last' as const,
            data: { group },
            label: `${group} ${samples.orderIndex[i].at(-1)}`,
            style: { dimOpacity: 1 },
          })),
        ],
      },
    },
    'change-point': {
      question: t(
        'Which change in picking time lasted beyond a single shift?',
        '拣货耗时的变化是单日尖峰，还是持续的水平变化？',
      ),
      finding: t(
        'The Oct 30 spike faded. Comparing the 14 days before Nov 8 with the 14 days starting then, average picking time fell from 43.1 to 28.8 minutes.',
        '10 月 30 日的尖峰很快回落。以 11 月 8 日为候选变化点，前后各 14 天的平均拣货耗时从 43.1 分钟降到 28.8 分钟。',
      ),
      json: {
        type: 'line',
        axisYTitle: t('Picking time (min)', '拣货耗时（分钟）'),
        data: [
          ...series([t('Before', '前段')], [samples.pickingMinutes[0]], (i) =>
            i < 15 ? `10/${17 + i}` : day(i - 14),
          ),
          ...series([t('After', '后段')], [samples.pickingMinutes[1]], (i) => day(8 + i)),
        ],
        style: { palette },
        annotations: [
          {
            type: 'rangeX',
            range: ['11/08', '11/28'],
            label: '',
            style: { fill: rose, fillOpacity: 0.08 },
          },
          {
            type: 'event',
            data: { time: '11/08', group: t('After', '后段') },
            label: t('Nov 8 shift', '11/08 变化点'),
            style: { stroke: amber },
          },
          {
            type: 'thresholdY',
            span: ['10/25', '11/07'],
            threshold: 43.1,
            label: '43.1',
            style: { stroke: blue },
          },
          {
            type: 'thresholdY',
            span: ['11/08', '11/21'],
            threshold: 28.8,
            label: '28.8',
            style: { stroke: rose },
          },
          { type: 'point', data: { time: '10/30' }, label: t('Spike', '单日尖峰') },
        ],
      },
    },
    'change-contribution': {
      question: t(
        'Which regional changes offset one another in the sales total?',
        '总销售额只小幅下降，背后有哪些相互抵消的变化？',
      ),
      finding: t(
        'East and North lost CNY 258,600 combined. South and West gained CNY 219,900, leaving a net decline of CNY 38,700.',
        '华东与华北合计减少 25.86 万元，华南与西部合计增加 21.99 万元。相互抵消后，销售额净减 3.87 万元。',
      ),
      json: bridge(sales, [before, ...shifts, after], [442.63, -18.48, 11.07, 10.92, -7.38]),
    },
    'multidimensional-contribution': {
      question: t(
        'Which region and channel account for the largest decline?',
        '按地区和渠道交叉拆解，哪一项贡献了最大的降幅？',
      ),
      finding: t(
        'Online sales in the East fell by CNY 148,100, about 80% of the regional decline. Stores in the West added CNY 79,000.',
        '华东线上商城减少 14.81 万元，约占华东降幅的 80%。西部直营门店增加 7.9 万元，是最大的正向贡献。',
      ),
      json: {
        ...matrix(regions, channels, [
          [-14.81, -2.94, -0.73],
          [3.8, 3.7, 3.6],
          [-0.8, -5.9, -0.7],
          [1.5, 1.5, 7.9],
        ]),
        title: change,
        label: { format: '+.2f' },
        annotations: [
          {
            type: 'highlight',
            data: { row: east, column: channels[0] },
          },
        ],
      },
    },
    'recursive-drilldown': {
      question: t(
        'What explains the decline after drilling into the weakest region?',
        '从降幅最大的地区继续下钻，哪个渠道解释了主要变化？',
      ),
      finding: t(
        'East fell by CNY 184,800. Online sales accounted for CNY 148,100 of that loss. The channel figures partition the decline, so they should not be added to it again.',
        '华东减少 18.48 万元，其中线上商城减少 14.81 万元。渠道变动拆解的是华东这部分降幅，不能与地区变动重复相加。',
      ),
      json: {
        type: 'concat',
        shareScales: ['value'],
        charts: [
          {
            type: 'bar',
            title: t('Regions (CNY 10k)', '地区变动（万元）'),
            data: bars([east, north, west, south], [-18.48, -7.38, 10.91, 11.07]),
            annotations: [{ type: 'highlight', data: { category: east } }],
          },
          {
            type: 'bar',
            title: t('East by channel (CNY 10k)', '华东渠道变动（万元）'),
            data: bars(channels, [-14.81, -2.94, -0.73]),
            annotations: [{ type: 'highlight', data: { category: channels[0] } }],
          },
        ],
      },
    },
    'factor-decomposition': {
      question: t(
        'Did lower volume or a lower unit price explain more of the sales decline?',
        '销量和单价同时下降，各自解释了多少销售额变化？',
      ),
      finding: t(
        'Volume fell from 327 to 103 units, accounting for CNY 111,400 of the decline. Price fell from CNY 520 to 475, accounting for another CNY 9,700.',
        '销量从 327 件降到 103 件，分摊了 11.14 万元的降幅；单价从 520 元降到 475 元，分摊了 0.97 万元。',
      ),
      json: bridge(
        sales,
        [
          before,
          t('Volume (327 → 103)', '销量（327 → 103 件）'),
          t('Price (520 → 475)', '单价（520 → 475 元）'),
          after,
        ],
        [17, -11.14, -0.97],
      ),
    },
    'structural-effect': {
      question: t(
        'Why did conversion fall despite improvements within groups?',
        '组内表现改善，为什么整体转化率反而下降？',
      ),
      finding: t(
        'Within-group improvements added 2.18 points. A shift in the population mix cost 10.88 points, reducing overall conversion from 28% to 19.3%.',
        '组内表现改善带来 2.18 个百分点的提升，但群体构成变化拉低了 10.88 个百分点，整体转化率从 28% 降到 19.3%。',
      ),
      json: bridge(
        t('Conversion (%) · change in pp', '转化率（%）· 变动为百分点'),
        [
          `${before} (%)`,
          t('Within groups (pp)', '组内表现 (pp)'),
          t('Mix (pp)', '群体构成 (pp)'),
          `${after} (%)`,
        ],
        [28, 2.18, -10.88],
      ),
    },
    'entry-exit-decomposition': {
      question: t(
        'How much of the sales gain came from new versus retained customers?',
        '销售额增长来自新增客户，还是存量客户？',
      ),
      finding: t(
        '37 new customers added CNY 350,000 and 28 lost customers took away CNY 240,000. The 134 retained customers added another CNY 110,000, half the net gain.',
        '新增 37 人贡献 35 万元，流失 28 人减少 24 万元。134 位存量客户多贡献 11 万元，占净增量的一半。',
      ),
      json: bridge(
        sales,
        [
          before,
          t('37 new', '新增 37 人'),
          t('28 lost', '流失 28 人'),
          t('134 retained', '存量 134 人'),
          after,
        ],
        [125, 35, -24, 11],
      ),
    },
    pareto: {
      question: t(
        'How many products account for at least 80% of sales?',
        '累计销售额达到 80% 需要多少款商品？',
      ),
      finding: t(
        'The first 10 products account for 79.83% of sales. Product 11 takes the share to 82.03%, crossing the cutoff.',
        '前 10 款商品累计贡献 79.83%，加入第 11 款后升至 82.03%，首次超过 80% 门槛。',
      ),
      json: {
        type: 'column',
        axisXTitle: t('Product rank', '商品排名'),
        axisYFormat: '.0%',
        label: false,
        data: samples.shares.map((share, i) => ({ category: String(i + 1), value: share / 100 })),
        annotations: [{ type: 'pareto', threshold: 0.8, label: '82.03%' }],
      },
    },
    concentration: {
      question: t(
        'Are sales more concentrated among the largest customers?',
        '销售额是否更集中在头部客户？',
      ),
      finding: t(
        'The top three customers generated 57% of sales this quarter, up from 42%. The concentration index (HHI) rose from 0.0996 to 0.1414.',
        '前三位客户的销售额占比从上季度的 42% 上升到本季度的 57%。集中度指数（HHI）从 0.0996 升至 0.1414。',
      ),
      json: {
        type: 'line',
        axisXTitle: t('Customer rank', '累计客户数'),
        axisYTitle: cumulative,
        data: series(
          [t('Last quarter', '上季度'), t('This quarter', '本季度')],
          samples.customerShare,
          (i) => i,
        ),
        annotations: [{ type: 'event', data: { time: 3 }, label: t('Top 3', '前三名') }],
      },
    },
    'long-tail': {
      question: t(
        'How much value remains outside the leading products?',
        '排除头部商品后，长尾商品合计贡献了多少？',
      ),
      finding: t(
        'The first 11 of 24 products contribute 82.03% of sales. The other 13 account for over half the catalog but only 17.97% of sales.',
        '24 款商品中，头部 11 款贡献了 82.03% 的销售额。其余 13 款占商品总数的一半以上，合计贡献 17.97%。',
      ),
      json: {
        type: 'line',
        axisXTitle: t('Share of products (%)', '累计商品数量占比（%）'),
        axisYTitle: cumulative,
        data: curve.flatMap((value, i) =>
          (i === 11 ? [0, 1] : [i > 11 ? 1 : 0]).map((tail) => ({
            time: Number(((i * 100) / 24).toFixed(2)),
            value,
            group: tail ? t('Tail', '尾部') : t('Head', '头部'),
          })),
        ),
        annotations: [
          { type: 'rangeX', range: [45.83, 100], label: t('Tail 17.97%', '尾部 17.97%') },
          {
            type: 'path',
            data: [
              { time: 0, value: 0 },
              { time: 100, value: 100 },
            ],
            style: { lineDash: [4, 3] },
          },
          {
            type: 'point',
            data: { time: 45.83, value: 82.03 },
            dropTo: ['x', 'y'],
            label: '82.03%',
          },
        ],
      },
    },
    'distribution-pattern': {
      question: t(
        'What does the mean hide about request durations?',
        '平均耗时掩盖了哪些分布特征？',
      ),
      finding: t(
        '96 of 800 requests have zero duration (12%). Positive values show two peaks and a long right tail. Reference lines use illustrative samples reconstructed from AVA bin counts, not the raw request log.',
        '800 次请求中有 96 次耗时为零，占 12%。正值呈双峰，右侧有长尾。参考线按 AVA 分箱频数生成的示例样本计算，并非原始请求日志的统计值。',
      ),
      json: {
        ...latencyHistogram,
        axisXTitle: t('Latency (ms)', '耗时（毫秒）'),
        axisYTitle: t('Requests', '请求数'),
        annotations: latencyHistogram.annotations.map((a) => ({
          ...a,
          label: `${a.label === 'Mean' ? t('Mean', '均值') : a.label} ${Math.round(a.threshold)} ms`,
        })),
      },
    },
    'dynamic-baseline': {
      question: t(
        'Was the last Monday unusual relative to previous Mondays?',
        '与此前 8 个周一相比，目标周一的订单量是否异常？',
      ),
      finding: t(
        'Sep 28 recorded 811 orders, 65 below the lower bound of 876. The baseline uses only earlier Mondays to account for weekday variation.',
        '9 月 28 日只有 811 单，比历史下限 876 单少了 65 单。基线仅使用此前 8 个周一，避免混入不同星期的波动。',
      ),
      json: {
        type: 'line',
        axisYTitle: t('Monday orders', '周一订单量（单）'),
        style: { palette },
        data: samples.monday.map(([time, value]) => ({
          time,
          value,
          group: time === '09/28' ? target : history,
        })),
        annotations: [
          {
            type: 'rangeOutside',
            data: { group: target },
            range: [876, 1068],
            label: '',
            style: { fill: blue, lineWidth: 0, dimOpacity: 1 },
          },
          {
            type: 'thresholdY',
            threshold: 1068,
            label: t('Upper 1,068', '上限 1,068'),
            style: { stroke: gray, lineWidth: 1 },
          },
          {
            type: 'thresholdY',
            threshold: 972,
            label: t('Mean 972', '均值 972'),
            style: { stroke: gray, lineWidth: 1 },
          },
          {
            type: 'thresholdY',
            threshold: 876,
            label: t('Lower 876', '下限 876'),
            style: { stroke: gray, lineWidth: 1 },
          },
          { type: 'thresholdX', threshold: '09/28', label: '', style: { stroke: rose } },
          {
            type: 'point',
            data: { time: '09/28', group: target },
            label: t('811 orders', '目标周一 811 单'),
            style: { labelFill: rose, fill: rose, stroke: rose, size: 5 },
          },
        ],
      },
    },
    'persistent-anomaly': {
      question: t(
        'Which dips were isolated, and which formed a sustained anomaly?',
        '哪些是偶发低点，哪些构成持续异常？',
      ),
      finding: t(
        'Orders recovered immediately after Nov 9. From Nov 16 to 20, they stayed below the daily lower bound for five days in a row.',
        '11 月 9 日的低点次日就恢复了。11 月 16 日至 20 日，订单量连续 5 天低于各自的历史下限。',
      ),
      json: {
        type: 'line',
        axisYTitle: t('Orders', '订单量（单）'),
        data: series([observed, baseline], [actual, mean], (i) => day(i + 1)),
        style: { palette: [blue, gray] },
        annotations: [
          {
            type: 'rangeOutside',
            data: { group: observed },
            range: actual.map((_, i): [string, number, number] => [day(i + 1), lower[i], upper[i]]),
            label: '',
            style: { fill: blue, dimOpacity: 1 },
          },
          ...[lower, upper].map((bounds) => ({
            type: 'path' as const,
            data: bounds.map((value, i) => ({ time: day(i + 1), value })),
            style: { lineDash: [4, 3], stroke: gray, lineWidth: 1 },
          })),
          {
            type: 'rangeX',
            range: ['11/16', '11/20'],
            label: t('5 days below', '连续偏低 5 天'),
            style: { fill: rose, fillOpacity: 0.09 },
          },
          {
            type: 'point',
            data: { time: '11/09', group: observed },
            label: t('Isolated', '单日偏低'),
            style: { labelFill: rose },
          },
        ],
      },
    },
    'multidimensional-anomaly': {
      question: t(
        'Does the biggest order loss also have the largest standardized deviation?',
        '订单损失最多的渠道，也是偏离历史水平最远的渠道吗？',
      ),
      finding: t(
        'East online lost 112 orders (z = −3.5). North partners lost only 55, but deviated further from their baseline (z = −4.6).',
        '华东线上商城减少 112 单，绝对损失最大。华北合作渠道只减少 55 单，但偏离基线 4.6 个标准差，异常程度更高。',
      ),
      json: {
        ...matrix(
          regions,
          channels,
          [
            [-3.5, -1.9, -0.5],
            [1.8, -0.6, 0.1],
            [-0.8, -4.6, 0.8],
            [-0.2, 0.6, 1.3],
          ],
          [
            ['−112\nz −3.5', '−53\nz −1.9', '−9\nz −0.5'],
            ['+37\nz +1.8', '−9\nz −0.6', '+1\nz +0.1'],
            ['−9\nz −0.8', '−55\nz −4.6', '+10\nz +0.8'],
            ['−4\nz −0.2', '+10\nz +0.6', '+20\nz +1.3'],
          ],
        ),
        title: t('Order change / z-score', '订单变动量 / z 分数'),
        annotations: [
          {
            type: 'highlight',
            data: { row: east, column: channels[0] },
          },
        ],
      },
    },
    'anomaly-impact': {
      question: t(
        'How much of the shortfall survived after gains elsewhere?',
        '其他时段的超额履约抵消了多少缺口？',
      ),
      finding: t(
        'A shortfall of 745 orders was partly offset by 270 above baseline. Actual fulfillment was 8,092 orders, 475 below baseline.',
        '履约不足合计 745 单，超额履约抵消了 270 单。实际履约 8,092 单，仍比历史基准少 475 单。',
      ),
      json: bridge(
        t('Orders fulfilled', '履约量（单）'),
        [before, t('Shortfall', '短缺小计'), t('Surplus', '超出小计'), t('Actual', '实际履约')],
        [8567, -745, 270],
      ),
    },
    'quadrant-analysis': {
      question: t(
        'Which groups combine high contribution with low reach?',
        '哪些群体客均贡献高，但覆盖率仍偏低？',
      ),
      finding: t(
        'High-potential and lapsed high-value customers exceed CNY 600 per person but reach only 23% and 18%. Together these groups contain 2,400 customers.',
        '高潜老客和沉睡高额客户的客均净贡献都超过 600 元，覆盖率却只有 23% 和 18%。两组共 2,400 人。',
      ),
      json: {
        type: 'scatter',
        axisXTitle: t('90-day net value (CNY)', '90 天客均净贡献（元）'),
        axisYTitle: t('Reach (%)', '已覆盖客户（%）'),
        label: true,
        style: { palette: [amber, blue] },
        data: [
          [870, 23, 1450],
          [722, 18, 950],
          [420, 45, 2100],
          [233, 16, 2900],
          [655, 55, 1300],
          [488, 31, 1800],
          [1012, 73, 700],
        ].map(([x, y, size], i) => ({
          x,
          y,
          size,
          group: i < 2 ? t('Priority', '待优先覆盖') : t('Other groups', '其他群体'),
          label: `${segmentNames[i]} · ${size}`,
        })),
        annotations: [
          {
            type: 'quadrant',
            data: { x: 600, y: 40 },
            highlight: 'bottomRight',
            label: '',
            style: { fill: amber, stroke: amber },
          },
        ],
      },
    },
    'benchmark-gap': {
      question: t(
        'Which city has the greatest potential gain at its own activation target?',
        '按各自的激活率目标估算，哪个城市可提升的人数最多？',
      ),
      finding: t(
        'Chengdu is 8 points short, equivalent to 112 activations. Hangzhou is only 5 points short but could gain 110 because its eligible population is larger.',
        '成都距目标差 8 个百分点，预计可增加 112 人。杭州只差 5 个百分点，但基数更大，预计也可增加 110 人。',
      ),
      json: {
        type: 'bullet',
        axisYTitle: t('Activation', '激活率'),
        axisYFormat: '.0%',
        label: { format: '.1%' },
        data: cities.map((category, i) => ({
          category,
          measures: [[0.28, 0.29, 0.31, 0.343, 0.39][i]],
          targets: [gaps[i][0] / 100],
          ranges: [0.44],
          gap: gaps[i][1],
          gain: gaps[i][2],
        })),
        annotations: [
          {
            type: 'sideColumns',
            columns: [
              { field: 'gap', title: t('Gap (pp)', '差距 (pp)') },
              { field: 'gain', title: t('Gain', '增量') },
            ],
          },
        ],
      },
      evidence: table(
        t('Gap and potential activations', '距目标及条件增量'),
        [
          t('City', '城市'),
          t('Goal (%)', '目标（%）'),
          t('Gap (pp)', '差距（百分点）'),
          t('Gain', '预计增量（人）'),
        ],
        cities.map((city, i) => [city, ...gaps[i]]),
      ),
    },
    'input-output-efficiency': {
      question: t(
        'Which channels outperform the portfolio return, and at what scale?',
        '哪些渠道的投入产出高于组合基准？投入规模有多大？',
      ),
      finding: t(
        'On-site recommendations returned 4.62× on CNY 42,000. Brand search returned 4× on a larger budget and generated CNY 38,000 more revenue.',
        '站内推荐投入 4.2 万元，回报倍数最高，达 4.62。品牌搜索回报为 4 倍，但投入更多，归因收入反而高出 3.8 万元。',
      ),
      json: {
        type: 'scatter',
        axisXTitle: t('Revenue / spend', '归因收入 / 投放额（元/元）'),
        label: true,
        data: media.map((y, i) => {
          const x = [4.62, 4, 3.5, 3, 2.42, 2.2, 2.1][i];
          return {
            y,
            x,
            label: `${x.toFixed(2)}×`,
            spend: spending[i][0],
            revenue: spending[i][1],
          };
        }),
        annotations: [
          {
            type: 'thresholdX',
            threshold: 2.95,
            label: t('Baseline 2.95×', '组合基准 2.95×'),
          },
          {
            type: 'sideColumns',
            columns: [
              { field: 'spend', title: t('Spend (10k)', '投入（万）') },
              { field: 'revenue', title: t('Sales (10k)', '收入（万）') },
            ],
          },
        ],
      },
      evidence: table(
        t('Channel scale (CNY 10k)', '渠道规模（万元）'),
        [t('Channel', '渠道'), t('Spend', '花费'), t('Revenue', '收入')],
        media.map((name, i) => [name, ...spending[i]]),
      ),
    },
    'funnel-bottleneck': {
      question: t(
        'Do the largest absolute loss and the highest drop-off rate occur at the same step?',
        '流失人数最多和流失率最高的是同一步吗？',
      ),
      finding: t(
        '380 of 1,000 visitors left before signup (38%). Only 320 left after signup, but that was 51.6% of the 620 who registered.',
        '访问到注册流失 380 人，占 38%。注册到购买流失 320 人，人数较少，但占注册人数的 51.6%，流失率更高。',
      ),
      json: {
        type: 'funnel',
        title: t('7-day purchase conversion: 30%', '7 日最终转化率 30%'),
        subtitle: t(
          '380 lost before signup · 320 before purchase',
          '访问到注册流失 380 人 · 注册到购买流失 320 人',
        ),
        conversionRateLabel: t('Rate', '转化'),
        data: bars([t('Visit', '访问'), t('Sign up', '注册'), t('Buy', '购买')], [1000, 620, 300]),
      },
    },
    'subgroup-discovery': {
      question: t(
        'Which subgroup differences hold up in an independent sample?',
        '哪些子群体的转化率差异在独立样本中仍然成立？',
      ),
      finding: t(
        'East app users outperformed the rest by 19.4 points in discovery and 24.3 in validation. North web users lagged by 16.1 and 19.3 points.',
        '华东 App 用户在发现样本中领先其余用户 19.4 个百分点，在验证样本中领先 24.3 个百分点。华北网页用户两次都落后。',
      ),
      json: paired(
        cohorts,
        [t('Discovery', '发现'), t('Validation', '验证')],
        differences,
        t('Conversion gap (pp)', '相对其余用户的转化率差（百分点）'),
        sizes,
        'pp',
      ),
      evidence: table(
        t('Gap in points / sample size (minimum 120)', '百分点差 / 样本数（门槛 ≥ 120 人）'),
        [t('Subgroup', '子群体'), t('Discovery', '发现样本'), t('Validation', '独立验证')],
        cohorts.map((name, i) => [name, ...differences[i].map((d, j) => `${d} / ${sizes[i][j]}`)]),
      ),
    },
    'segment-lift': {
      question: t(
        'Which groups renew at higher rates than the remaining members?',
        '相较于其余会员，哪些群体的续订率更高？',
      ),
      finding: t(
        'Frequent members renewed at 1.57× the rate of other members, a gap of 26.2 points. Dormant members renewed at only 0.55×.',
        '高频会员的续订率是其余会员的 1.57 倍，高出 26.2 个百分点。沉睡会员的续订率则只有其余会员的 0.55 倍。',
      ),
      json: {
        type: 'bar',
        axisYTitle: renew,
        style: { palette },
        label: { format: '+.1f' },
        data: bars(
          [frequent, dormant, t('Light', '轻度会员'), regular, newUsers],
          [26.2, -24.2, -9.6, 9.5, -4.5],
        ).map((d, i) => ({
          ...d,
          group: d.value > 0 ? t('Above', '高于其余会员') : t('Below', '低于其余会员'),
          lift: `${[1.57, 0.55, 0.82, 1.2, 0.91][i]}×`,
        })),
        annotations: [{ type: 'sideColumns', columns: [{ field: 'lift', title: 'Lift' }] }],
      },
    },
    'segment-stability': {
      question: t(
        'Which renewal gaps remain outside a two-point tolerance across months?',
        '以正负 2 个百分点为容许区间，哪些群体的差异持续存在？',
      ),
      finding: t(
        'Across six months, frequent members stayed at least 13.3 points ahead. Dormant members lagged by at least 19.6 points. New members switched sides repeatedly.',
        '连续 6 个月，高频会员的续订率至少领先 13.3 个百分点，沉睡会员至少落后 19.6 个百分点。新注册群体的差异方向则多次反转。',
      ),
      json: {
        type: 'line',
        axisYTitle: renew,
        data: series([regular, newUsers, dormant, frequent], samples.renewal, (i) =>
          t(['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'][i], `${6 + i} 月`),
        ),
        annotations: [{ type: 'rangeY', range: [-2, 2], label: '±2 pp' }],
      },
    },
    'correlation-matrix': {
      question: t(
        'Which variables have the strongest linear relationship, and how many observations support it?',
        '哪两个变量的线性关联最强？有多少对有效观测？',
      ),
      finding: t(
        'Items per order and pages viewed have the strongest correlation (r = 0.79, n = 242). Sample sizes vary by pair, and correlation does not imply causation.',
        '商品件数与浏览页数的相关系数最高，为 0.79，有效样本为 242 对。各单元格的样本量不同，相关性不能说明因果关系。',
      ),
      json: {
        ...matrix(
          metrics,
          metrics,
          correlations,
          correlations.map((row, i) =>
            row.map((v, j) => `${v > 0 ? '+' : ''}${v.toFixed(2)}\nn=${support[i][j]}`),
          ),
        ),
        title: t('Pearson r / sample size', 'Pearson 相关系数 / 有效样本数'),
        annotations: [
          {
            type: 'highlight',
            data: { row: metrics[0], column: metrics[1] },
          },
        ],
      },
    },
    'nonlinear-association': {
      question: t(
        'At what discount does the increase in unit sales level off?',
        '折扣率提高到多少之后，销量增幅开始趋缓？',
      ),
      finding: t(
        'Above 24% off, median sales level off at 157.8–158.8 units a day. The line uses all 315 observations (45 per bin); the points show a 63-observation sample.',
        '折扣率达到 24% 后，各箱的日销量中位数仅在 157.8 至 158.8 件之间波动。折线取自原图全部 315 个观测（每箱 45 个），散点展示其中 63 个样本。',
      ),
      json: {
        type: 'scatter',
        ...discount,
        data: coordinates(samples.discount),
        style: { mark: { point: { fillOpacity: 0.35, strokeOpacity: 0 } } },
        annotations: [
          {
            type: 'path',
            data: coordinates(samples.medians),
            label: t('Bin medians', '分箱中位销量'),
            style: { stroke: amber },
          },
          {
            type: 'point',
            data: coordinates(samples.medians),
            label: '',
            pulse: false,
            style: { fill: amber, stroke: amber, size: 3 },
          },
          {
            type: 'rangeX',
            range: [24, 42],
            label: t('Discount ≥ 24%', '折扣率 ≥ 24%'),
          },
        ],
      },
    },
    'stratified-association': {
      question: t(
        'Does the pooled discount–sales relationship hold within each region?',
        '折扣率和销量的总体关联，在各地区内还成立吗？',
      ),
      finding: t(
        'In the full AVA data (n = 144), pooled r is −0.81, versus +0.89, +0.84 and +0.84 by region. The lines fit the 48 displayed observations and show the same reversal.',
        'AVA 原图的 144 个观测中，总体相关系数为 −0.81，华东、华南、华北分别为 +0.89、+0.84、+0.84。这里用展示的 48 个样本重新拟合，仍能看到总体与各地区的趋势相反。',
      ),
      json: {
        type: 'facet',
        by: 'region',
        includeOverall: true,
        chart: {
          type: 'scatter',
          ...discount,
          annotations: [{ type: 'trendLine' }],
        },
        data: samples.regions.flatMap((rows, i) =>
          coordinates(rows).map((d) => ({ ...d, region: regions[i], group: regions[i] })),
        ),
      },
    },
    'simpsons-paradox': {
      question: t(
        'Why does A lead overall when B wins in both intent groups?',
        '方案 B 在两层人群中都领先，为什么合计后却是 A 领先？',
      ),
      finding: t(
        'High-intent users make up 90% of A but only 10% of B. The different weights reverse the ranking: overall conversion is 74% for A and 33.8% for B.',
        '高意向用户在 A 中占 90%，在 B 中只占 10%。权重差异让整体排名反转：A 的转化率为 74%，B 为 33.8%。',
      ),
      json: paired(intent, ['A', 'B'], rates, t('Conversion (%)', '转化率（%）'), intentSizes, '%'),
      evidence: table(
        t('Conversion / sample size', '分层转化率 / 样本数'),
        [t('Intent', '意向层'), 'A', 'B'],
        intent.map((name, i) => [name, ...rates[i].map((r, j) => `${r}% / ${intentSizes[i][j]}`)]),
      ),
    },
    'opportunity-impact': {
      question: t(
        'How much incremental value remains after both variable and fixed costs?',
        '从新增转化价值中扣除触达成本和固定成本后，还剩多少收益？',
      ),
      finding: t(
        'At 70% adoption among 1,600 customers, lifting conversion from 28% to 36% adds CNY 37,632 in value. Subtracting CNY 8,960 for outreach and CNY 3,872 in fixed costs leaves CNY 24,800.',
        '按 1,600 人、70% 采用率、转化率从 28% 提升到 36% 估算，新增转化价值 37,632 元。扣除 8,960 元触达成本和 3,872 元固定成本后，净收益为 24,800 元。',
      ),
      json: bridge(
        t('Value (CNY 1k)', '情景金额（千元）'),
        [
          t('Added value', '新增转化价值'),
          t('Outreach', '触达成本'),
          t('Fixed costs', '固定成本'),
          t('Net value', '净收益'),
        ],
        [37.632, -8.96, -3.872],
      ),
    },
  } satisfies Record<MethodId, Scenario>;
}
