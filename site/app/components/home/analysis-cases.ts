const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
const sum = (rows: { value: number }[]) => rows.reduce((total, row) => total + row.value, 0);

const regionalSales = [
  ['East', 24000],
  ['South', 18000],
  ['North', 16000],
  ['West', 10000],
  ['East', 21382],
  ['South', 14150],
  ['North', 12991],
  ['West', 8764],
] as const;
const monthlySales = [
  ['2026-01-01', 5000],
  ['2026-01-15', 7000],
  ['2026-02-01', 10000],
  ['2026-02-15', 8000],
  ['2026-03-01', 9000],
  ['2026-03-15', 6000],
  ['2026-04-01', 14000],
  ['2026-04-15', 10000],
] as const;
const channelSales = [
  ['Organic', 'Q3', 26000],
  ['Organic', 'Q4', 21000],
  ['Paid', 'Q3', 18000],
  ['Paid', 'Q4', 24000],
  ['Referral', 'Q3', 8000],
  ['Referral', 'Q4', 10000],
  ['Organic', 'Q4', 18000],
] as const;

function groupRevenue<Row extends readonly [...string[], number]>(
  rows: readonly Row[],
  group: (row: Row) => string,
) {
  const totals = new Map<string, number>();
  rows.forEach((row) => {
    const key = group(row);
    totals.set(key, (totals.get(key) ?? 0) + Number(row.at(-1)));
  });
  return [...totals];
}

const regions = groupRevenue(regionalSales, ([region]) => region)
  .map(([category, value]) => ({ category, value }))
  .sort((left, right) => right.value - left.value);
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr'];
const months = groupRevenue(monthlySales, ([date]) => date.slice(5, 7))
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([month, value]) => ({ time: monthNames[Number(month) - 1], value }));
const channels = groupRevenue(channelSales, ([channel, quarter]) => `${channel}/${quarter}`).map(
  ([key, value]) => {
    const [category, group] = key.split('/');
    return { category, group, value };
  },
);
const q4 = channels.filter(({ group }) => group === 'Q4');
const regionalLeader = regions[0];
const channelLeader = q4.reduce((leader, row) => (row.value > leader.value ? row : leader));
const april = months[3];
const eastShare = percent(regionalLeader.value / sum(regions));
const aprilGrowth = percent(april.value / months[2].value - 1);
const organicShare = percent(channelLeader.value / sum(q4));
const chartOptions = { axisXTitle: false, axisYTitle: false, label: false };

type AnalysisCase = {
  id: string;
  label: string;
  question: string;
  answer: string;
  values: Record<string, string>;
  title: string;
  file: string;
  query: string;
  finding: [string, string];
  annotationNote: string;
  chartLabel: string;
  sourceHeaders: string[];
  source: string[][];
  resultHeaders: string[];
  result: string[][];
  focusRow: number;
  input: Record<string, unknown>;
};

export const cases: AnalysisCase[] = [
  {
    id: 'regions',
    label: 'Rank regions',
    question: 'Which region brings in the most revenue?',
    answer: 'East leads with {revenue}, contributing {share} of total revenue.',
    values: { revenue: money.format(regionalLeader.value), share: eastShare },
    title: 'Revenue by region',
    file: 'regional-sales.csv',
    query:
      'SELECT region, SUM(revenue) AS revenue\nFROM sales\nGROUP BY region\nORDER BY revenue DESC;',
    finding: ['East’s share', eastShare],
    annotationNote: 'Highlight the leader and show its share of total revenue.',
    chartLabel: 'Bar chart',
    sourceHeaders: ['Region', 'Revenue'],
    source: regionalSales.map(([region, value]) => [region, money.format(value)]),
    resultHeaders: ['Region', 'Total revenue'],
    result: regions.map(({ category, value }) => [category, money.format(value)]),
    focusRow: 0,
    input: {
      ...chartOptions,
      type: 'bar',
      data: regions,
      annotations: [
        {
          type: 'contribution',
          data: { category: regionalLeader.category },
          label: eastShare,
          style: { dimOpacity: 0.3 },
        },
      ],
    },
  },
  {
    id: 'trend',
    label: 'Track revenue',
    question: 'How did revenue change from January to April?',
    answer:
      'April reached {revenue}, up {growth} from March. Revenue doubled compared with January.',
    values: { revenue: money.format(april.value), growth: aprilGrowth },
    title: 'Monthly revenue',
    file: 'monthly-sales.csv',
    query:
      "SELECT STRFTIME('%m', date) AS month, SUM(revenue) AS revenue\nFROM sales\nGROUP BY 1\nORDER BY 1;",
    finding: ['Month over month', `+${aprilGrowth}`],
    annotationNote: 'Mark the highest month and the local low with analysis annotations.',
    chartLabel: 'Line chart',
    sourceHeaders: ['Date', 'Revenue'],
    source: monthlySales.map(([date, value]) => [date, money.format(value)]),
    resultHeaders: ['Month', 'Total revenue'],
    result: months.map(({ time, value }) => [time, money.format(value)]),
    focusRow: months.indexOf(april),
    input: {
      ...chartOptions,
      type: 'line',
      data: months,
      annotations: [
        { type: 'maxY', label: 'Highest month', style: { dimOpacity: 0.45 } },
        { type: 'valley', label: 'Local low', style: { dimOpacity: 0.45 } },
      ],
    },
  },
  {
    id: 'channels',
    label: 'Compare channels',
    question: 'Which channel leads revenue in Q4?',
    answer: 'Organic ranks first in Q4 with {revenue}, accounting for {share} of Q4 revenue.',
    values: { revenue: money.format(channelLeader.value), share: organicShare },
    title: 'Revenue by channel',
    file: 'channel-sales.csv',
    query:
      'SELECT channel, quarter, SUM(revenue) AS revenue\nFROM sales\nGROUP BY channel, quarter\nORDER BY channel, quarter;',
    finding: ['Organic’s Q4 share', organicShare],
    annotationNote: 'Rank the Q4 values and highlight the leading channel.',
    chartLabel: 'Grouped columns',
    sourceHeaders: ['Channel', 'Quarter', 'Revenue'],
    source: channelSales.map(([channel, quarter, value]) => [
      channel,
      quarter,
      money.format(value),
    ]),
    resultHeaders: ['Channel', 'Quarter', 'Total revenue'],
    result: channels.map(({ category, group, value }) => [category, group, money.format(value)]),
    focusRow: channels.indexOf(channelLeader),
    input: {
      ...chartOptions,
      type: 'column',
      group: true,
      data: channels,
      annotations: [
        {
          type: 'topN',
          n: 1,
          data: { group: 'Q4' },
          label: 'Q4 leader',
          style: { dimOpacity: 0.4 },
        },
      ],
    },
  },
];
