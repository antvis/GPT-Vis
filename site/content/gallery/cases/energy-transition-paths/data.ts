import rawRecords from './data.json';

export type Country = '中国' | '美国' | '德国';

export interface EnergyRecord {
  country: Country;
  iso: 'CHN' | 'USA' | 'DEU';
  year: number;
  total: number;
  fossil: number;
  renewable: number;
  nuclear: number;
  hydro: number;
  wind: number;
  solar: number;
  otherRenewable: number;
  coal: number;
  gas: number;
  oil: number;
  renewableShare: number;
  fossilShare: number;
}

export const records = rawRecords as EnergyRecord[];
export const countries: Country[] = ['中国', '美国', '德国'];
export const years = Array.from({ length: 26 }, (_, index) => 2000 + index);

export function getRecord(country: Country, year: number) {
  const record = records.find((row) => row.country === country && row.year === year);
  if (!record) throw new Error(`Missing energy record: ${country} ${year}`);
  return record;
}

export function countryRecords(country: Country, startYear: number, endYear: number) {
  return records.filter(
    (row) => row.country === country && row.year >= startYear && row.year <= endYear,
  );
}

export const signed = (value: number, digits = 1) =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(digits)}`;

export const twh = (value: number) =>
  value.toLocaleString('zh-CN', { maximumFractionDigits: value >= 100 ? 0 : 1 });
