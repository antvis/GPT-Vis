import type { Country, EnergyRecord } from './data';

export type ChartScale = 'absolute' | 'index';

export type RenewableSourceKey = 'wind' | 'solar' | 'hydro' | 'otherRenewable';

export interface LinePoint {
  time: string;
  group: string;
  value: number;
}

export interface ColumnPoint {
  category: string;
  group: string;
  value: number;
}

export interface BarPoint {
  category: string;
  value: number;
}

export function buildGenerationTrend(
  rows: readonly EnergyRecord[],
  countryNames: readonly Country[],
  startYear: number,
  endYear: number,
  scale: ChartScale,
): LinePoint[] {
  return countryNames.flatMap((name) => {
    const base = rows.find((row) => row.country === name && row.year === startYear)?.total;
    if (base === undefined) throw new Error(`Missing energy record: ${name} ${startYear}`);
    return rows
      .filter((row) => row.country === name && row.year >= startYear && row.year <= endYear)
      .sort((left, right) => left.year - right.year)
      .map((row) => ({
        time: String(row.year),
        group: name,
        value: Number(
          (scale === 'absolute' ? row.total : (row.total / base) * 100).toFixed(2),
        ),
      }));
  });
}

export function buildShareTrend(rows: readonly EnergyRecord[]): LinePoint[] {
  const orderedRows = [...rows].sort((left, right) => left.year - right.year);
  return [
    ...orderedRows.map((row) => ({
      time: String(row.year),
      group: '可再生能源',
      value: Number(row.renewableShare.toFixed(2)),
    })),
    ...orderedRows.map((row) => ({
      time: String(row.year),
      group: '化石能源',
      value: Number(row.fossilShare.toFixed(2)),
    })),
  ];
}

export function buildStructure(rows: readonly EnergyRecord[]): ColumnPoint[] {
  return rows.flatMap((row) => [
    { category: String(row.year), group: '可再生能源', value: row.renewable },
    { category: String(row.year), group: '化石能源', value: row.fossil },
    { category: String(row.year), group: '核电', value: row.nuclear },
  ]);
}

export function buildGrowthSources(
  start: EnergyRecord,
  end: EnergyRecord,
  sources: ReadonlyArray<readonly [RenewableSourceKey, string]>,
): BarPoint[] {
  return sources.map(([key, label]) => ({
    category: label,
    value: Number((end[key] - start[key]).toFixed(2)),
  }));
}