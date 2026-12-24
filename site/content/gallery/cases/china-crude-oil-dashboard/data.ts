export interface OilRecord {
  year: number;
  production: number;
  imports: number;
  exports: number;
  netImports: number;
  apparentConsumption: number;
  selfSufficiencyPct: number;
  importDependencePct: number;
}

interface OilRawRecord {
  year: number;
  production: number;
  imports: number;
  exports: number;
}

const round2 = (value: number) => Number(value.toFixed(2));

const raw: OilRawRecord[] = [
  { year: 2016, production: 19968.5, imports: 38100.7, exports: 294.1 },
  { year: 2017, production: 19150.6, imports: 41946.2, exports: 486.1 },
  { year: 2018, production: 18932.4, imports: 46188.5, exports: 262.7 },
  { year: 2019, production: 19101.4, imports: 50567.6, exports: 81.0 },
  { year: 2020, production: 19476.9, imports: 54200.7, exports: 163.8 },
  { year: 2021, production: 19888.1, imports: 51292.2, exports: 261.1 },
  { year: 2022, production: 20472.2, imports: 50823.1, exports: 205.2 },
  { year: 2023, production: 20902.6, imports: 56399.0, exports: 142.09 },
  { year: 2024, production: 21289.1, imports: 55342.0, exports: 208.96 },
  { year: 2025, production: 21608.7, imports: 57773.0, exports: 428.13 },
];

export const oilRecords: OilRecord[] = raw.map((row) => {
  const netImports = row.imports - row.exports;
  const apparentConsumption = row.production + netImports;
  const selfSufficiencyPct = (row.production / apparentConsumption) * 100;
  return {
    ...row,
    netImports: round2(netImports),
    apparentConsumption: round2(apparentConsumption),
    selfSufficiencyPct: round2(selfSufficiencyPct),
    importDependencePct: round2(100 - selfSufficiencyPct),
  };
});

export const years = oilRecords.map((row) => row.year);
export const firstRecord = oilRecords[0];
export const latestRecord = oilRecords[oilRecords.length - 1];

export const SOURCE_NOTE =
  '表观消费量 = 国内产量 + 净进口量，未考虑库存变化，与实际消费量存在一定差异。2023 年出口量通过次年公布的同比增加量反推。';
