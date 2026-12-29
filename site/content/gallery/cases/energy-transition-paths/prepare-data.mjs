import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE_URL =
  'https://catalog.ourworldindata.org/garden/energy/2026-09-10/owid_energy/owid_energy.csv';
const EXPECTED_SHA256 = '9d8efc4a9b1cc2ffdfa7f7f6f1e171b2922e0be2d97c0edf2982e874357ed6de';
const directory = path.dirname(fileURLToPath(import.meta.url));
const outputPath = path.join(directory, 'data.json');
const countries = [
  ['China', '中国', 'CHN'],
  ['United States', '美国', 'USA'],
  ['Germany', '德国', 'DEU'],
];
const sourceNames = new Map(countries.map(([sourceName, country]) => [sourceName, country]));
const allowedYears = new Set(Array.from({ length: 26 }, (_, index) => 2000 + index));
const fields = {
  total: 'electricity_generation_twh',
  fossil: 'fossil_fuels_electricity_twh',
  renewable: 'renewables_electricity_twh',
  nuclear: 'nuclear_electricity_twh',
  hydro: 'hydro_electricity_twh',
  wind: 'wind_electricity_twh',
  solar: 'solar_electricity_twh',
  otherRenewable: 'other_renewables_including_bioenergy_electricity_twh',
  coal: 'coal_electricity_twh',
  gas: 'gas_electricity_twh',
  oil: 'oil_electricity_twh',
  renewableShare: 'renewables_electricity_share_pct',
  fossilShare: 'fossil_fuels_electricity_share_pct',
};
const requiredHeaders = ['country', 'year', ...Object.values(fields)];

async function sourceCsv() {
  if (process.argv[2] === '--local') {
    return readFile(process.argv[3], 'utf8');
  }
  const response = await fetch(SOURCE_URL);
  if (!response.ok) throw new Error(`OWID download failed: HTTP ${response.status}`);
  const csv = await response.text();
  const digest = createHash('sha256').update(csv).digest('hex');
  if (digest !== EXPECTED_SHA256) {
    throw new Error(
      `Source checksum changed: ${digest}. Review the new release before updating data.`,
    );
  }
  return csv;
}

// The fixed OWID export has simple CSV fields, but handle quoted commas and escaped quotes
// so a formatting change cannot silently shift columns.
function parseCsvLine(line) {
  const cells = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted) {
      if (char === '"' && line[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      cells.push(cell);
      cell = '';
    } else {
      cell += char;
    }
  }
  if (quoted) throw new Error('Unterminated quoted CSV field');
  cells.push(cell);
  return cells;
}

function parseCsv(csv) {
  const lines = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  if (lines.length < 2) throw new Error('CSV is empty');
  const headers = parseCsvLine(lines[0]);
  const missing = requiredHeaders.filter((header) => !headers.includes(header));
  if (missing.length > 0) throw new Error(`Missing CSV headers: ${missing.join(', ')}`);
  const column = Object.fromEntries(headers.map((header, index) => [header, index]));
  const rows = [];
  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    const cells = parseCsvLine(lines[lineIndex]);
    if (cells.length !== headers.length) {
      throw new Error(
        `CSV column mismatch on line ${lineIndex + 1}: expected ${headers.length}, received ${cells.length}`,
      );
    }
    rows.push(cells);
  }
  return { column, rows };
}

const { column, rows } = parseCsv(await sourceCsv());
const selected = new Map();
for (const cells of rows) {
  const sourceName = cells[column.country];
  const year = Number(cells[column.year]);
  if (!sourceNames.has(sourceName) || !allowedYears.has(year)) continue;
  const key = `${sourceName}:${year}`;
  if (selected.has(key)) throw new Error(`Duplicate source row: ${sourceName} ${year}`);
  selected.set(key, cells);
}

const records = countries.flatMap(([sourceName, country, iso]) => {
  return Array.from({ length: 26 }, (_, index) => {
    const year = 2000 + index;
    const cells = selected.get(`${sourceName}:${year}`);
    if (!cells) throw new Error(`Missing source row: ${sourceName} ${year}`);
    const record = { country, iso, year };
    for (const [key, field] of Object.entries(fields)) {
      const value = Number(cells[column[field]]);
      if (!Number.isFinite(value)) throw new Error(`Invalid ${field}: ${sourceName} ${year}`);
      record[key] = value;
    }
    return record;
  });
});

if (records.length !== 78) throw new Error(`Expected 78 records, received ${records.length}`);
await writeFile(outputPath, `${JSON.stringify(records, null, 2)}\n`);
console.log(`Wrote ${records.length} verified records to ${outputPath}`);
console.log(`Source: ${SOURCE_URL}`);