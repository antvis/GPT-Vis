export interface YearRecord {
  year: number;
  /** 全国硕士研究生招生考试报名人数，单位：万人 */
  applicants: number;
  /** 全国硕士招生人数（教育部统计公报口径），单位：万人；未公布年份缺省 */
  admissions?: number;
}

export const records: YearRecord[] = [
  { year: 2015, applicants: 164.9, admissions: 57.06 },
  { year: 2016, applicants: 177, admissions: 58.98 },
  { year: 2017, applicants: 201, admissions: 72.22 },
  { year: 2018, applicants: 238, admissions: 76.25 },
  { year: 2019, applicants: 290, admissions: 81.13 },
  { year: 2020, applicants: 341, admissions: 99.05 },
  { year: 2021, applicants: 377, admissions: 105.07 },
  { year: 2022, applicants: 457, admissions: 110.35 },
  { year: 2023, applicants: 474, admissions: 114.84 },
  { year: 2024, applicants: 438, admissions: 118.57 },
  { year: 2025, applicants: 388, admissions: 123.68 },
  { year: 2026, applicants: 343 },
  { year: 2027, applicants: 347 },
];

export interface LedgerRow extends YearRecord {
  /** 较上年增减，单位：万人 */
  change: number | null;
  /** 同比增速，单位：% */
  yoy: number | null;
  /** 报名人数 ÷ 硕士招生人数，单位：人 / 名额 */
  ratio: number | null;
}

const round = (value: number, digits: number) => Number(value.toFixed(digits));

export const rows: LedgerRow[] = records.map((record, index) => {
  const previous = index > 0 ? records[index - 1] : undefined;
  return {
    ...record,
    change: previous ? round(record.applicants - previous.applicants, 1) : null,
    yoy: previous ? round((record.applicants / previous.applicants - 1) * 100, 1) : null,
    ratio: record.admissions ? round(record.applicants / record.admissions, 2) : null,
  };
});

export const byYear = (year: number): LedgerRow =>
  rows.find((row) => row.year === year) ?? rows[rows.length - 1];

export const trendData = rows.map(({ year, applicants }) => ({ time: year, value: applicants }));

export const changeData = rows.slice(1).map(({ year, change }) => ({
  category: String(year),
  value: change as number,
}));

export const ratioData = rows
  .filter((row) => row.ratio !== null)
  .map(({ year, ratio }) => ({ category: String(year), value: ratio as number }));

/** 与年份游标联动的「本年看点」 */
export const yearNotes: Record<number, string> = {
  2015: '起点：164.9 万，此后连续八年上涨。',
  2016: '八年连涨的第一年：+12.1 万。',
  2017: '首次突破 200 万：201 万。',
  2018: '单年增加 37 万，涨幅 18.4%。',
  2019: '逼近 300 万：290 万。',
  2020: '突破 300 万：341 万；硕士招生同步扩至 99.05 万。',
  2021: '377 万；硕士招生首次突破 100 万。',
  2022: '单年净增 80 万，报名 ÷ 名额冲到 4.14 的峰值。',
  2023: '报名峰值 474 万；此后连续三年下降。',
  2024: '首次下降：−36 万，结束八年连涨。',
  2025: '再降 50 万；硕士招生 123.68 万，比值回落至 3.14。',
  2026: '343 万：三年累计少 131 万；硕士招生尚未公布。',
  2027: '347 万：止跌回升 +4 万；硕士招生尚未公布。',
};

const baseApplicants = records[0].applicants;
const baseAdmissions = records[0].admissions as number;

/** 报名人数与硕士招生人数指数（2015 = 100），仅覆盖两者都有数据的 2015—2025 年 */
export const indexData = records
  .filter((record) => record.admissions !== undefined)
  .flatMap(({ year, applicants, admissions }) => [
    { time: year, value: round((applicants / baseApplicants) * 100, 1), group: '报名人数' },
    {
      time: year,
      value: round(((admissions as number) / baseAdmissions) * 100, 1),
      group: '硕士招生',
    },
  ]);

const ratioStart = byYear(2022);
const ratioEnd = byYear(2025);
const startApplicants = ratioStart.applicants;
const endApplicants = ratioEnd.applicants;
const startAdmissions = ratioStart.admissions as number;
const endAdmissions = ratioEnd.admissions as number;
const rawRatioStart = startApplicants / startAdmissions;
const rawRatioEnd = endApplicants / endAdmissions;
/** Shapley 分解：对「先变报名」和「先变招生」两种顺序取平均，两项相加等于比值总变化 */
const applicantEffect =
  0.5 *
  (endApplicants / startAdmissions -
    rawRatioStart +
    (rawRatioEnd - startApplicants / endAdmissions));
const admissionsEffect =
  0.5 *
  (startApplicants / endAdmissions -
    rawRatioStart +
    (rawRatioEnd - endApplicants / startAdmissions));
const totalEffect = Math.abs(applicantEffect) + Math.abs(admissionsEffect);

export const ratioDecline = {
  fromYear: ratioStart.year,
  toYear: ratioEnd.year,
  fromRatio: ratioStart.ratio as number,
  toRatio: ratioEnd.ratio as number,
  total: round(Math.abs(rawRatioEnd - rawRatioStart), 2),
  applicantDrop: round(Math.abs(applicantEffect), 2),
  admissionsLift: round(Math.abs(admissionsEffect), 2),
  applicantShare: Math.round((Math.abs(applicantEffect) / totalEffect) * 100),
  admissionsShare: Math.round((Math.abs(admissionsEffect) / totalEffect) * 100),
};

/** 情景演算基数：报名取已公布的 2027 年，硕士招生取最新公布的 2025 年（2026、2027 年尚未公布） */
export const scenarioBase = {
  applicantYear: 2027,
  applicantBase: byYear(2027).applicants,
  admissionsYear: 2025,
  admissionsBase: byYear(2025).admissions as number,
  referenceRatio: byYear(2025).ratio as number,
};

export const scenarioRatioAt = (applicantGrowth: number, admissionsGrowth: number) =>
  (scenarioBase.applicantBase * (1 + applicantGrowth / 100)) /
  (scenarioBase.admissionsBase * (1 + admissionsGrowth / 100));
