export const cycle = 20;
export const regular = cycle / 2;

// A passenger is h / cycle likely to land in a gap of length h, then waits h / 2 on average.
export function schedule(second: number) {
  const gaps = [second, cycle - second];
  const mean = gaps.reduce((total, h) => total + h * h, 0) / (2 * cycle);
  const longer = Math.max(...gaps);
  // The first h - t minutes of a gap entail more than t minutes of waiting.
  const over = (t: number) =>
    (100 * gaps.reduce((total, h) => total + Math.max(0, h - t), 0)) / cycle;
  return { mean, longer, over };
}
