export const baseline = { noise: 8, c: 2, m: 2, limit: 200 };
export const tolerance = 1e-7;
export const width = 256;
export const height = 192;
export const truth = Uint8Array.from({ length: width * height }, (_, i) =>
  Number(((i % width) - 127.5) ** 2 + (Math.floor(i / width) - 95.5) ** 2 <= 52 ** 2),
);

function cluster(hist: Uint32Array, { c, m, limit }: typeof baseline) {
  let centers = Array.from({ length: c }, (_, i) => 70 + (115 * i) / (c - 1));
  const moves: number[] = [];
  const weights = new Float64Array(c);
  while (moves.length < limit) {
    const sums = new Float64Array(c);
    const totals = new Float64Array(c);
    for (let g = 0; g < hist.length; g++) {
      if (!hist[g]) continue;
      let nearest = Infinity;
      for (let i = 0; i < c; i++) {
        weights[i] = Math.abs(g - centers[i]);
        nearest = Math.min(nearest, weights[i]);
      }
      // Scaling by the nearest distance keeps inverse powers bounded.
      let total = 0;
      for (let i = 0; i < c; i++) {
        weights[i] =
          nearest === 0 ? Number(weights[i] === 0) : (nearest / weights[i]) ** (2 / (m - 1));
        total += weights[i];
      }
      for (let i = 0; i < c; i++) {
        const w = hist[g] * (weights[i] / total) ** m;
        sums[i] += w * g;
        totals[i] += w;
      }
    }
    const next = centers.map((v, i) => (totals[i] ? sums[i] / totals[i] : v));
    const move = Math.max(...next.map((v, i) => Math.abs(v - centers[i])));
    moves.push(move);
    centers = next;
    if (move < tolerance) break;
  }
  centers.sort((a, b) => a - b);
  let left = 0;
  for (let i = 1; i < c - 1; i++) {
    if (centers[i + 1] - centers[i] > centers[left + 1] - centers[left]) left = i;
  }
  return { centers, moves, threshold: (centers[left] + centers[left + 1]) / 2 };
}

export function run(percent: number, options: typeof baseline) {
  const gray = new Uint8Array(truth.length);
  const hist = new Uint32Array(256);
  let seed = 42;
  for (let i = 0; i < gray.length; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const noise = (seed / 4294967296 - 0.5) * 2 * options.noise;
    const light = 1 - (percent / 100) * ((i % width) / 255);
    gray[i] = Math.max(0, Math.min(255, Math.round((truth[i] ? 190 : 75) * light + noise)));
    hist[gray[i]]++;
  }
  const fit = cluster(hist, options);
  const mask = new Uint8Array(gray.length);
  let tp = 0,
    fp = 0,
    fn = 0,
    tn = 0;
  for (let i = 0; i < gray.length; i++) {
    mask[i] = Number(gray[i] > fit.threshold);
    if (mask[i]) {
      if (truth[i]) tp++;
      else fp++;
    } else if (truth[i]) fn++;
    else tn++;
  }
  return { percent, gray, mask, ...fit, tp, fp, fn, tn, iou: tp / (tp + fp + fn) };
}
