// Run outside the site in a scratch directory (see README.md).
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { estimate } from './solar.mjs';

const load = createRequire(import.meta.url);
const { Body, Observer, SearchRiseSet, Seasons } = load('astronomy-engine');

const points = [
  ['漠河', 53, 122.5],
  ['哈尔滨', 45.8, 126.5],
  ['北京', 39.9, 116.4],
  ['武汉', 30.6, 114.3],
  ['成都', 30.6, 104.1],
  ['广州', 23.1, 113.3],
  ['三亚', 18.3, 109.5],
];
const start = '2026-11-01';
const end = '2027-02-15';
const midnight = (date) => Date.parse(date + 'T00:00:00+08:00');
const day = 86400000;
const solstice = Math.floor((Seasons(2026).dec_solstice.date.getTime() - midnight(start)) / day);

function sample([name, lat, lon], alternative = false) {
  const observer = new Observer(lat, lon, 0);
  const rise = [];
  const set = [];
  for (let time = midnight(start); time <= midnight(end); time += day) {
    function offset(direction) {
      if (alternative) return estimate(time, lat, lon, -direction);
      const event = SearchRiseSet(Body.Sun, observer, direction, new Date(time), 1);
      if (!event) throw new Error(name + ': missing event');
      return event.date.getTime() - time;
    }
    const morning = offset(1);
    const evening = offset(-1);
    assert(0 < morning && morning < evening && evening < day);
    rise.push(morning);
    set.push(evening);
  }
  return { name, lat, lon, rise, set };
}

// Keep the additional point out of the seven-city comparison.
const sites = points.map((point) => sample(point));
const north = ['三亚北移样点', 18.34, 109.5];
const nearby = sample(north);
const alternative = [points.at(-1), north].map((point) => sample(point, true));

const output = new URL('./winter.json', import.meta.url);
const snapshot = { start, end, solstice, sites, nearby, alternative };

if (process.argv.includes('--check')) {
  assert.deepEqual(snapshot, JSON.parse(readFileSync(output, 'utf8')));
  const samples = [...sites, nearby, ...alternative];
  const intervals = [];
  const counts = [];
  for (const { name, rise, set } of samples) {
    const first = set.indexOf(Math.min(...set));
    const last = rise.indexOf(Math.max(...rise));
    const lengths = set.map((v, i) => v - rise[i]);
    assert(first < solstice && solstice < last);
    assert.equal(lengths.indexOf(Math.min(...lengths)), solstice);
    if (intervals.length < sites.length) assert(Math.abs(lengths[last] - lengths[first]) < 60000);
    intervals.push(last - first);
    const printed = (v) => Math.round(v / 60000);
    let visible = 0;
    for (let i = 1; i < rise.length; i++) {
      if (
        i > first &&
        i <= last &&
        printed(rise[i]) > printed(rise[i - 1]) &&
        printed(set[i]) > printed(set[i - 1])
      )
        visible++;
      assert.equal(rise[i] > rise[i - 1] && set[i] > set[i - 1], i > first && i <= last);
    }
    console.log(
      name,
      'days',
      rise.length,
      'interval',
      last - first,
      'visible after rounding',
      visible,
    );
    counts.push(visible);
  }
  assert.deepEqual(intervals, [17, 23, 28, 38, 38, 48, 56, 55, 56, 56]);
  assert.deepEqual(counts.slice(0, sites.length), [4, 5, 7, 9, 4, 9, 7]);
  const pair = [sites.at(-1), nearby, ...alternative];
  const startIndex = solstice - 28;
  assert.deepEqual(
    pair.map(({ set }) => set[startIndex + 1] - set[startIndex]),
    [31, -11, 279, 235],
  );
  const shifts = pair.map(({ set }) => set[solstice] - set[startIndex]);
  assert(Math.max(...shifts) - Math.min(...shifts) < 2000);
} else {
  writeFileSync(output, JSON.stringify(snapshot, null, 2) + '\n');
}
