export type Box = readonly [number, number, number, number];
export type Klass = 'A' | 'B';
export interface GroundTruth {
  id: string;
  klass: Klass;
  box: Box;
}
export interface Prediction extends GroundTruth {
  score: number;
}
export interface Scene {
  id: string;
  title: string;
  note: string;
  truth: GroundTruth[];
  predictions: Prediction[];
}
export type Kind = 'tp' | 'duplicate' | 'wrongClass' | 'localization' | 'background' | 'filtered';
export interface PredictionAudit {
  prediction: Prediction;
  kind: Kind;
  partnerId: string | null;
  overlap: number;
}
export interface Counts {
  tp: number;
  fp: number;
  fn: number;
  duplicate: number;
  wrongClass: number;
  localization: number;
  background: number;
  filtered: number;
  truth: number;
  totalPredictions: number;
}
export interface Audit extends Counts {
  precision: number | null;
  recall: number | null;
}
export interface SceneAudit extends Audit {
  predictions: PredictionAudit[];
  missed: GroundTruth[];
}

// Exactly reproducible, hand-authored synthetic boxes in a 100×74 coordinate plane.
// No detector, camera, patient data, or trained model is involved.
const g = (id: string, klass: Klass, box: Box): GroundTruth => ({ id, klass, box });
const p = (id: string, klass: Klass, score: number, box: Box): Prediction => ({
  id,
  klass,
  score,
  box,
});
export const scenes: Scene[] = [
  {
    id: 'clear',
    title: '01 / 清晰分离',
    note: '三个正确框彼此分离，另有一个低置信度背景框。',
    truth: [
      g('G1', 'A', [8, 9, 29, 31]),
      g('G2', 'B', [38, 12, 59, 33]),
      g('G3', 'A', [68, 42, 91, 64]),
    ],
    predictions: [
      p('P1', 'A', 0.94, [8, 9, 29, 31]),
      p('P2', 'B', 0.83, [39, 12, 59, 32]),
      p('P3', 'A', 0.71, [69, 43, 91, 64]),
      p('P4', 'B', 0.2, [9, 47, 26, 63]),
    ],
  },
  {
    id: 'duplicate',
    title: '02 / 重复与低分',
    note: '一个目标被预测两次，另一个正确框分数偏低，还有背景框。',
    truth: [
      g('G1', 'A', [12, 12, 33, 34]),
      g('G2', 'B', [43, 12, 64, 34]),
      g('G3', 'A', [65, 49, 84, 68]),
    ],
    predictions: [
      p('P1', 'A', 0.96, [12, 12, 33, 34]),
      p('P2', 'A', 0.82, [14, 14, 34, 35]),
      p('P3', 'B', 0.69, [43, 12, 64, 34]),
      p('P4', 'A', 0.34, [65, 49, 84, 68]),
      p('P5', 'B', 0.55, [8, 50, 28, 65]),
    ],
  },
  {
    id: 'offset',
    title: '03 / 偏移与错类',
    note: '同类偏移框的 IoU 约为 0.43；另一个框位置正确却类别错误。',
    truth: [
      g('G1', 'A', [8, 12, 28, 32]),
      g('G2', 'B', [42, 14, 62, 34]),
      g('G3', 'A', [66, 45, 86, 65]),
    ],
    predictions: [
      p('P1', 'A', 0.92, [8, 12, 28, 32]),
      p('P2', 'B', 0.85, [50, 14, 70, 34]),
      p('P3', 'B', 0.8, [66, 45, 86, 65]),
      p('P4', 'A', 0.32, [66, 45, 86, 65]),
    ],
  },
  {
    id: 'empty',
    title: '04 / 空背景',
    note: '没有真实目标，但有两条背景预测；本场景召回率没有定义。',
    truth: [],
    predictions: [p('P1', 'A', 0.86, [12, 17, 31, 39]), p('P2', 'B', 0.25, [64, 41, 84, 61])],
  },
  {
    id: 'missed',
    title: '05 / 完全漏检',
    note: '两个真实目标，没有任何预测；本场景精确率没有定义。',
    truth: [g('G1', 'A', [15, 17, 36, 39]), g('G2', 'B', [58, 42, 81, 63])],
    predictions: [],
  },
];

export function boxIou(a: Box, b: Box): number {
  const area = (box: Box) => Math.max(0, box[2] - box[0]) * Math.max(0, box[3] - box[1]);
  const intersection =
    Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) *
    Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const union = area(a) + area(b) - intersection;
  return union > 0 ? intersection / union : 0;
}
function bounded(x: number): void {
  if (!Number.isFinite(x) || x < 0 || x > 1) {
    throw new RangeError('Thresholds must be finite values in [0, 1]');
  }
}
function newCounts(): Counts {
  return {
    tp: 0,
    fp: 0,
    fn: 0,
    duplicate: 0,
    wrongClass: 0,
    localization: 0,
    background: 0,
    filtered: 0,
    truth: 0,
    totalPredictions: 0,
  };
}
function withRatios(counts: Counts): Audit {
  const total = counts.tp + counts.fp;
  return {
    ...counts,
    precision: total > 0 ? counts.tp / total : null,
    recall: counts.truth > 0 ? counts.tp / counts.truth : null,
  };
}

export function auditScene(scene: Scene, confidence: number, iouThreshold: number): SceneAudit {
  bounded(confidence);
  bounded(iouThreshold);
  const counts = newCounts();
  counts.truth = scene.truth.length;
  counts.totalPredictions = scene.predictions.length;
  const matched = new Set<string>();
  const classified: PredictionAudit[] = [];
  // Score-first greedy matching; ties are resolved by the stable ID.
  const ranked = [...scene.predictions].sort(
    (a, b) => b.score - a.score || a.id.localeCompare(b.id),
  );
  for (const prediction of ranked) {
    const candidates = scene.truth
      .map((truth) => ({ truth, overlap: boxIou(prediction.box, truth.box) }))
      .sort((a, b) => b.overlap - a.overlap || a.truth.id.localeCompare(b.truth.id));
    const qualifies = (x: (typeof candidates)[number]) =>
      x.overlap > 0 && x.overlap >= iouThreshold;
    const same = (x: (typeof candidates)[number]) => x.truth.klass === prediction.klass;
    const available = candidates.find((x) => qualifies(x) && same(x) && !matched.has(x.truth.id));
    const duplicate = candidates.find((x) => qualifies(x) && same(x) && matched.has(x.truth.id));
    const wrong = candidates.find((x) => qualifies(x) && !same(x));
    const best = candidates[0]?.overlap > 0 ? candidates[0] : undefined;
    let kind: Kind;
    let partner = best;
    if (prediction.score < confidence) {
      counts.filtered++;
      kind = 'filtered';
    } else if (available) {
      matched.add(available.truth.id);
      counts.tp++;
      kind = 'tp';
      partner = available;
    } else {
      counts.fp++;
      if (duplicate) {
        kind = 'duplicate';
        partner = duplicate;
      } else if (wrong) {
        kind = 'wrongClass';
        partner = wrong;
      } else if (best) {
        kind = 'localization';
      } else {
        kind = 'background';
      }
      counts[kind]++;
    }
    classified.push({
      prediction,
      kind,
      partnerId: partner?.truth.id ?? null,
      overlap: partner?.overlap ?? 0,
    });
  }
  const missed = scene.truth.filter((truth) => !matched.has(truth.id));
  counts.fn = missed.length;
  return { ...withRatios(counts), predictions: classified, missed };
}

export function auditAll(input: Scene[], confidence: number, iouThreshold: number): Audit {
  bounded(confidence);
  bounded(iouThreshold);
  const total = newCounts();
  for (const scene of input) {
    const current = auditScene(scene, confidence, iouThreshold);
    for (const key of Object.keys(total) as Array<keyof Counts>) total[key] += current[key];
  }
  return withRatios(total);
}

export function confidenceSweep(input: Scene[], iouThreshold: number) {
  return Array.from({ length: 21 }, (_, i) => {
    const threshold = i / 20;
    return { threshold, ...auditAll(input, threshold, iouThreshold) };
  });
}
