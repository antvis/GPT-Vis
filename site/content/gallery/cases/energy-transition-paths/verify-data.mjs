import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const records = JSON.parse(await readFile(path.join(directory, 'data.json'), 'utf8'));
const countries = ['中国', '美国', '德国'];
const close = (left, right, tolerance = 0.051) =>
  assert.ok(Math.abs(left - right) <= tolerance, `${left} != ${right}`);

assert.equal(records.length, 78);
for (const country of countries) {
  const rows = records.filter((row) => row.country === country);
  assert.equal(rows.length, 26);
  assert.deepEqual(
    rows.map((row) => row.year),
    Array.from({ length: 26 }, (_, i) => 2000 + i),
  );
}

for (const row of records) {
  close(row.total, row.fossil + row.renewable + row.nuclear);
  close(row.renewable, row.hydro + row.wind + row.solar + row.otherRenewable);
  close(row.fossil, row.coal + row.gas + row.oil);
  close(row.renewableShare, (row.renewable / row.total) * 100, 0.002);
  close(row.fossilShare, (row.fossil / row.total) * 100, 0.002);
}

const endpoint = (country, year) =>
  records.find((row) => row.country === country && row.year === year);
assert.equal(endpoint('中国', 2025).renewableShare, 37.043716);
assert.equal(endpoint('美国', 2025).total, 4519.79);
assert.equal(endpoint('德国', 2025).nuclear, 0);

for (const country of countries) {
  const first = endpoint(country, 2000);
  const last = endpoint(country, 2025);
  console.log(
    `${country}: 可再生占比 ${first.renewableShare.toFixed(2)}% → ${last.renewableShare.toFixed(2)}%，` +
      `风光增量 ${(last.wind + last.solar - first.wind - first.solar).toFixed(2)} TWh`,
  );
}
console.log('PASS: 78 records, year coverage, energy balances, shares, and endpoint sentinels.');
