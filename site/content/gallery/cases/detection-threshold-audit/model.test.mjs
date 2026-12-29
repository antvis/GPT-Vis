import assert from 'node:assert/strict';
import test from 'node:test';
import { auditAll, auditScene, boxIou, confidenceSweep, scenes } from './model.ts';

const box = (id, klass, x1, y1, x2, y2) => ({ id, klass, box: [x1, y1, x2, y2] });
const pred = (id, klass, score, x1, y1, x2, y2) => ({ ...box(id, klass, x1, y1, x2, y2), score });
const t = (truth, predictions) => ({
  id: 'fixture',
  title: 'fixture',
  note: 'fixture',
  truth,
  predictions,
});

test('IoU uses intersection over union, with no area for touching edges', () => {
  assert.equal(boxIou([0, 0, 10, 10], [0, 0, 5, 10]), 0.5);
  assert.equal(boxIou([0, 0, 10, 10], [10, 0, 20, 10]), 0);
  assert.equal(boxIou([0, 0, 10, 10], [0, 0, 10, 10]), 1);
});

test('confidence and IoU equality count as passing thresholds', () => {
  const res = auditScene(
    t([box('g', 'A', 0, 0, 10, 10)], [pred('p', 'A', 0.5, 0, 0, 5, 10)]),
    0.5,
    0.5,
  );
  assert.equal(res.tp, 1);
  assert.equal(res.fp, 0);
  assert.equal(res.fn, 0);
  assert.equal(res.predictions[0].kind, 'tp');
});

test('high-confidence matching removes a truth once and duplicate is a subtype of FP', () => {
  const res = auditScene(
    t(
      [box('g', 'A', 0, 0, 10, 10)],
      [pred('lo', 'A', 0.6, 0, 0, 10, 10), pred('hi', 'A', 0.9, 0, 0, 10, 10)],
    ),
    0.5,
    0.5,
  );
  assert.equal(res.tp, 1);
  assert.equal(res.fp, 1);
  assert.equal(res.duplicate, 1);
  assert.equal(res.predictions.find((x) => x.prediction.id === 'hi').kind, 'tp');
  assert.equal(res.predictions.find((x) => x.prediction.id === 'lo').kind, 'duplicate');
  assert.equal(res.precision, 0.5);
  assert.equal(res.recall, 1);
});

test('wrong class cannot match a truth; weak overlap and background remain distinct', () => {
  const res = auditScene(
    t(
      [box('g', 'A', 0, 0, 10, 10)],
      [
        pred('wrong', 'B', 0.99, 0, 0, 10, 10),
        pred('weak', 'A', 0.8, 0, 0, 3, 10),
        pred('bg', 'A', 0.6, 20, 20, 30, 30),
      ],
    ),
    0.5,
    0.5,
  );
  assert.equal(res.tp, 0);
  assert.equal(res.fp, 3);
  assert.equal(res.fn, 1);
  assert.equal(res.wrongClass, 1);
  assert.equal(res.localization, 1);
  assert.equal(res.background, 1);
  assert.equal(res.precision, 0);
  assert.equal(res.recall, 0);
});

test('equal scores are resolved by ID rather than input order', () => {
  const res = auditScene(
    t(
      [box('g', 'A', 0, 0, 10, 10)],
      [pred('b', 'A', 0.8, 0, 0, 10, 10), pred('a', 'A', 0.8, 0, 0, 10, 10)],
    ),
    0.5,
    0.5,
  );
  assert.equal(res.predictions.find((x) => x.prediction.id === 'a').kind, 'tp');
  assert.equal(res.predictions.find((x) => x.prediction.id === 'b').kind, 'duplicate');
});

test('zero denominators are null and filtered predictions are not false positives', () => {
  const empty = auditScene(t([], []), 0.5, 0.5);
  assert.equal(empty.precision, null);
  assert.equal(empty.recall, null);
  const bg = auditScene(t([], [pred('p', 'A', 0.5, 0, 0, 10, 10)]), 0.5, 0.5);
  assert.equal(bg.precision, 0);
  assert.equal(bg.recall, null);
  const filtered = auditScene(
    t([box('g', 'A', 0, 0, 10, 10)], [pred('p', 'A', 0.49, 0, 0, 10, 10)]),
    0.5,
    0.5,
  );
  assert.equal(filtered.filtered, 1);
  assert.equal(filtered.fp, 0);
  assert.equal(filtered.fn, 1);
  assert.equal(filtered.precision, null);
  assert.equal(filtered.recall, 0);
});

test('matching never crosses scene boundaries and aggregation is micro-counted', () => {
  const scene1 = t([box('g', 'A', 0, 0, 10, 10)], []);
  const scene2 = t([], [pred('g', 'A', 0.9, 0, 0, 10, 10)]);
  const res = auditAll([scene1, scene2], 0.5, 0.5);
  assert.equal(res.tp, 0);
  assert.equal(res.fp, 1);
  assert.equal(res.fn, 1);
  assert.equal(res.precision, 0);
  assert.equal(res.recall, 0);
});

test('fixed five-scene example has hand-derived default and changed counts', () => {
  assert.equal(scenes.length, 5);
  const base = auditAll(scenes, 0.5, 0.5);
  assert.deepEqual(
    [
      base.tp,
      base.fp,
      base.fn,
      base.duplicate,
      base.wrongClass,
      base.localization,
      base.background,
      base.filtered,
    ],
    [6, 5, 5, 1, 1, 1, 2, 4],
  );
  const low = auditAll(scenes, 0.25, 0.5);
  assert.deepEqual([low.tp, low.fp, low.fn, low.filtered], [8, 6, 3, 1]);
  const relaxed = auditAll(scenes, 0.5, 0.4);
  assert.deepEqual([relaxed.tp, relaxed.fp, relaxed.fn], [7, 4, 4]);
});

test('IoU zero does not match disjoint boxes; invalid threshold rejected', () => {
  const res = auditScene(
    t([box('g', 'A', 0, 0, 10, 10)], [pred('p', 'A', 0.99, 20, 20, 30, 30)]),
    0,
    0,
  );
  assert.equal(res.tp, 0);
  assert.equal(res.background, 1);
  assert.throws(() => auditScene(t([], []), -0.1, 0.5), RangeError);
  assert.throws(() => auditScene(t([], []), 0.5, Number.NaN), RangeError);
});

test('sweep includes the same computed operating point and skips undefined precision only', () => {
  const rows = confidenceSweep(scenes, 0.5);
  assert.equal(rows.length, 21);
  assert.equal(rows[10].threshold, 0.5);
  assert.equal(rows[10].precision, 6 / 11);
  assert.equal(rows[10].recall, 6 / 11);
  assert.equal(rows[20].precision, null);
  assert.equal(rows[20].recall, 0);
});
